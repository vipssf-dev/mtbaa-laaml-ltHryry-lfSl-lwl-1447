import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStudentSchema, insertTeacherSchema, insertSheetSchema } from "@shared/schema";

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (req.session && req.session.isAuthenticated) {
    next();
  } else {
    res.status(401).json({ success: false, message: "غير مصرح بالدخول" });
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Login endpoint
  app.post("/api/login", (req, res) => {
    const { username, password } = req.body;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      req.session.isAuthenticated = true;
      req.session.username = username;
      req.session.save((err) => {
        if (err) {
          console.error("Session save error:", err);
          res.status(500).json({ success: false, message: "حدث خطأ في حفظ الجلسة" });
        } else {
          res.json({ success: true, message: "تم تسجيل الدخول بنجاح" });
        }
      });
    } else {
      res.status(401).json({ success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
    }
  });

  // Logout endpoint
  app.post("/api/logout", (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        res.status(500).json({ success: false, message: "حدث خطأ أثناء تسجيل الخروج" });
      } else {
        res.json({ success: true, message: "تم تسجيل الخروج بنجاح" });
      }
    });
  });

  // Check auth status
  app.get("/api/auth/status", (req, res) => {
    res.json({ 
      isAuthenticated: req.session?.isAuthenticated || false,
      username: req.session?.username || null
    });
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
