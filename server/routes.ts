import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertStudentSchema, insertTeacherSchema, insertSheetSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Get all sheets with their teachers and students
  app.get("/api/sheets", async (req, res) => {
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

  // Create a new sheet
  app.post("/api/sheets", async (req, res) => {
    try {
      const validatedData = insertSheetSchema.parse(req.body);
      const newSheet = await storage.createSheet(validatedData);
      res.status(201).json(newSheet);
    } catch (error) {
      console.error("Error creating sheet:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Create a new teacher
  app.post("/api/teachers", async (req, res) => {
    try {
      const validatedData = insertTeacherSchema.parse(req.body);
      const newTeacher = await storage.createTeacher(validatedData);
      res.status(201).json(newTeacher);
    } catch (error) {
      console.error("Error creating teacher:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Create a new student
  app.post("/api/students", async (req, res) => {
    try {
      const validatedData = insertStudentSchema.parse(req.body);
      const newStudent = await storage.createStudent(validatedData);
      res.status(201).json(newStudent);
    } catch (error) {
      console.error("Error creating student:", error);
      res.status(400).json({ error: "Invalid request data" });
    }
  });

  // Update a student
  app.patch("/api/students/:id", async (req, res) => {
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

  // Delete a student
  app.delete("/api/students/:id", async (req, res) => {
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
