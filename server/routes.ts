import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStudentSchema, insertTeacherSchema, insertSheetSchema } from "@shared/schema";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import reportData from "../client/src/data/report-data.json";

function transformReportDataToApiFormat(semester: string = "1") {
  let studentIdCounter = 1;
  let teacherIdCounter = 1;

  return reportData.sheets.map((sheet, sheetIndex) => ({
    id: sheetIndex + 1,
    name: sheet.name,
    semester,
    teachers: sheet.teachers.map((teacher) => {
      const teacherId = teacherIdCounter++;
      return {
        id: teacherId,
        name: teacher.name,
        sheetId: sheetIndex + 1,
        portfolio: teacher.portfolio,
        students: teacher.students
          .filter(s => s.name && s.name.trim() !== "")
          .map((student) => ({
            id: studentIdCounter++,
            name: student.name,
            class: student.class,
            type: student.type,
            count: student.count,
            accuracy: student.accuracy,
            followUp: student.followUp,
            reinforcement: student.reinforcement,
            teacherId: teacherId,
          })),
      };
    }),
  }));
}

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

// ── Persistent token store (survives server restarts) ──────────────────────
const TOKENS_FILE = path.join(process.cwd(), ".tokens.json");

type TokenData = { username: string; expiresAt: number };

function loadTokens(): Map<string, TokenData> {
  try {
    if (fs.existsSync(TOKENS_FILE)) {
      const raw = JSON.parse(fs.readFileSync(TOKENS_FILE, "utf8"));
      const now = Date.now();
      // Filter out expired tokens on load
      const valid = Object.entries(raw as Record<string, TokenData>)
        .filter(([, v]) => v.expiresAt > now);
      return new Map(valid);
    }
  } catch {}
  return new Map();
}

function saveTokens(map: Map<string, TokenData>) {
  try {
    const obj: Record<string, TokenData> = {};
    map.forEach((v, k) => { obj[k] = v; });
    fs.writeFileSync(TOKENS_FILE, JSON.stringify(obj), "utf8");
  } catch {}
}

const tokens: Map<string, TokenData> = loadTokens();
console.log(`Loaded ${tokens.size} active session(s) from disk`);

function getUsername(req: Request): string {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    const token = authHeader.substring(7);
    const tokenData = tokens.get(token);
    return tokenData?.username || "unknown";
  }
  return "unknown";
}

function generateToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "غير مصرح بالدخول" });
  }
  
  const token = authHeader.substring(7);
  const tokenData = tokens.get(token);
  
  if (!tokenData || tokenData.expiresAt < Date.now()) {
    tokens.delete(token);
    return res.status(401).json({ success: false, message: "انتهت صلاحية الجلسة" });
  }
  
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Login endpoint
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      const token = generateToken();
      tokens.set(token, {
        username,
        expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days
      });
      saveTokens(tokens);
      res.json({ success: true, message: "تم تسجيل الدخول بنجاح", token });
    } else {
      res.status(401).json({ success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    }
  });

  // Logout endpoint
  app.post("/api/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.substring(7);
      tokens.delete(token);
      saveTokens(tokens);
    }
    res.json({ success: true, message: "تم تسجيل الخروج بنجاح" });
  });

  // Check auth status
  app.get("/api/auth/status", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.json({ isAuthenticated: false, username: null });
    }
    
    const token = authHeader.substring(7);
    const tokenData = tokens.get(token);
    
    if (!tokenData || tokenData.expiresAt < Date.now()) {
      tokens.delete(token);
      return res.json({ isAuthenticated: false, username: null });
    }
    
    res.json({ isAuthenticated: true, username: tokenData.username });
  });

  // Get all sheets with their teachers and students
  app.get("/api/sheets", async (req, res) => {
    const semester = (req.query.semester as string) || "1";
    try {
      const allSheets = await storage.getAllSheets(semester);
      
      if (!allSheets || allSheets.length === 0) {
        console.log(`Database empty for semester ${semester}, using JSON fallback data`);
        const fallbackData = transformReportDataToApiFormat(semester);
        return res.json({ sheets: fallbackData });
      }
      
      const sheetsWithData = await Promise.all(
        allSheets.map(async (sheet) => {
          const teachersData = await storage.getTeachersBySheetId(sheet.id);
          
          const teachersWithStudents = await Promise.all(
            teachersData.map(async (teacher) => {
              const studentsData = await storage.getStudentsByTeacherId(teacher.id);
              return {
                ...teacher,
                students: studentsData,
              };
            })
          );
          
          return {
            ...sheet,
            teachers: teachersWithStudents,
          };
        })
      );
      
      res.json({ sheets: sheetsWithData });
    } catch (error) {
      console.error("Error fetching sheets, using fallback:", error);
      const fallbackData = transformReportDataToApiFormat(semester);
      res.json({ sheets: fallbackData });
    }
  });

  // Create a new sheet (protected)
  app.post("/api/sheets", requireAuth, async (req, res) => {
    try {
      const validatedData = insertSheetSchema.parse(req.body);
      const newSheet = await storage.createSheet(validatedData);
      res.status(201).json(newSheet);
    } catch (error) {
      console.error("Error creating sheet:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Create a new teacher (protected)
  app.post("/api/teachers", requireAuth, async (req, res) => {
    try {
      const validatedData = insertTeacherSchema.parse(req.body);
      const newTeacher = await storage.createTeacher(validatedData);
      res.status(201).json(newTeacher);
    } catch (error) {
      console.error("Error creating teacher:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Create a new student (protected)
  app.post("/api/students", requireAuth, async (req, res) => {
    try {
      const validatedData = insertStudentSchema.parse(req.body);
      const newStudent = await storage.createStudent(validatedData);
      
      await storage.createVersionRecord({
        entityType: "student",
        entityId: newStudent.id,
        action: "create",
        previousData: null,
        newData: newStudent,
        changedBy: getUsername(req),
        changedAt: new Date().toISOString(),
        description: `إضافة طالب جديد: ${newStudent.name}`,
      });
      
      res.status(201).json(newStudent);
    } catch (error) {
      console.error("Error creating student:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Update a student (protected)
  app.patch("/api/students/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const currentStudent = await storage.getStudentById(id);
      
      if (!currentStudent) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      const updatedStudent = await storage.updateStudent(id, req.body);
      
      if (updatedStudent) {
        await storage.createVersionRecord({
          entityType: "student",
          entityId: id,
          action: "update",
          previousData: currentStudent,
          newData: updatedStudent,
          changedBy: getUsername(req),
          changedAt: new Date().toISOString(),
          description: `تعديل بيانات الطالب: ${currentStudent.name}`,
        });
      }
      
      res.json(updatedStudent);
    } catch (error) {
      console.error("Error updating student:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Delete a student (protected)
  app.delete("/api/students/:id", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const currentStudent = await storage.getStudentById(id);
      
      if (!currentStudent) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      const deleted = await storage.deleteStudent(id);
      
      if (deleted) {
        await storage.createVersionRecord({
          entityType: "student",
          entityId: id,
          action: "delete",
          previousData: currentStudent,
          newData: null,
          changedBy: getUsername(req),
          changedAt: new Date().toISOString(),
          description: `حذف الطالب: ${currentStudent.name}`,
        });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting student:", error);
      res.status(500).json({ error: "Failed to delete student" });
    }
  });

  // Version History endpoints
  app.get("/api/versions", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const history = await storage.getAllVersionHistory(limit);
      res.json({ versions: history });
    } catch (error) {
      console.error("Error fetching version history:", error);
      res.status(500).json({ error: "Failed to fetch version history" });
    }
  });

  app.get("/api/versions/:entityType/:entityId", requireAuth, async (req, res) => {
    try {
      const { entityType, entityId } = req.params;
      const history = await storage.getVersionHistory(entityType, parseInt(entityId));
      res.json({ versions: history });
    } catch (error) {
      console.error("Error fetching entity version history:", error);
      res.status(500).json({ error: "Failed to fetch version history" });
    }
  });

  app.post("/api/versions/:id/revert", requireAuth, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const success = await storage.revertToVersion(id, getUsername(req));
      
      if (success) {
        res.json({ success: true, message: "تم استعادة الإصدار بنجاح" });
      } else {
        res.status(400).json({ success: false, message: "فشل في استعادة الإصدار" });
      }
    } catch (error) {
      console.error("Error reverting to version:", error);
      res.status(500).json({ error: "Failed to revert to version" });
    }
  });

  return httpServer;
}
