import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStudentSchema, insertTeacherSchema, insertSheetSchema } from "@shared/schema";
import crypto from "crypto";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const tokens = new Map<string, { username: string; expiresAt: number }>();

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
        expiresAt: Date.now() + 24 * 60 * 60 * 1000,
      });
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

  // Get all sheets with their teachers and students (protected)
  app.get("/api/sheets", requireAuth, async (req, res) => {
    try {
      const allSheets = await storage.getAllSheets();
      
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
      console.error("Error fetching sheets:", error);
      res.status(500).json({ error: "Failed to fetch sheets" });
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
      const updatedStudent = await storage.updateStudent(id, req.body);
      
      if (!updatedStudent) {
        return res.status(404).json({ error: "Student not found" });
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
      const deleted = await storage.deleteStudent(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "Student not found" });
      }
      
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting student:", error);
      res.status(500).json({ error: "Failed to delete student" });
    }
  });

  return httpServer;
}
