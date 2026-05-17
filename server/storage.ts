import { db } from "./db";
import { 
  students, 
  teachers, 
  sheets,
  versionHistory,
  type Student,
  type InsertStudent,
  type Teacher,
  type InsertTeacher,
  type Sheet,
  type InsertSheet,
  type VersionHistory,
  type InsertVersionHistory
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Sheets
  getAllSheets(semester?: string): Promise<Sheet[]>;
  getSheetById(id: number): Promise<Sheet | undefined>;
  createSheet(sheet: InsertSheet): Promise<Sheet>;

  // Teachers
  getTeachersBySheetId(sheetId: number): Promise<Teacher[]>;
  getTeacherById(id: number): Promise<Teacher | undefined>;
  createTeacher(teacher: InsertTeacher): Promise<Teacher>;
  updateTeacher(id: number, teacher: Partial<InsertTeacher>): Promise<Teacher | undefined>;

  // Students
  getStudentsByTeacherId(teacherId: number): Promise<Student[]>;
  getStudentById(id: number): Promise<Student | undefined>;
  createStudent(student: InsertStudent): Promise<Student>;
  updateStudent(id: number, student: Partial<InsertStudent>): Promise<Student | undefined>;
  deleteStudent(id: number): Promise<boolean>;

  // Version History
  createVersionRecord(record: InsertVersionHistory): Promise<VersionHistory>;
  getVersionHistory(entityType: string, entityId: number): Promise<VersionHistory[]>;
  getAllVersionHistory(limit?: number): Promise<VersionHistory[]>;
  getVersionById(id: number): Promise<VersionHistory | undefined>;
  revertToVersion(versionId: number, changedBy: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  // Sheets
  async getAllSheets(semester: string = "1"): Promise<Sheet[]> {
    return await db.select().from(sheets).where(eq(sheets.semester, semester));
  }

  async getSheetById(id: number): Promise<Sheet | undefined> {
    const result = await db.select().from(sheets).where(eq(sheets.id, id));
    return result[0];
  }

  async createSheet(sheet: InsertSheet): Promise<Sheet> {
    const result = await db.insert(sheets).values(sheet).returning();
    return result[0];
  }

  // Teachers
  async getTeachersBySheetId(sheetId: number): Promise<Teacher[]> {
    return await db.select().from(teachers).where(eq(teachers.sheetId, sheetId));
  }

  async getTeacherById(id: number): Promise<Teacher | undefined> {
    const result = await db.select().from(teachers).where(eq(teachers.id, id));
    return result[0];
  }

  async createTeacher(teacher: InsertTeacher): Promise<Teacher> {
    const result = await db.insert(teachers).values(teacher).returning();
    return result[0];
  }

  async updateTeacher(id: number, teacher: Partial<InsertTeacher>): Promise<Teacher | undefined> {
    const result = await db.update(teachers).set(teacher).where(eq(teachers.id, id)).returning();
    return result[0];
  }

  // Students
  async getStudentsByTeacherId(teacherId: number): Promise<Student[]> {
    return await db.select().from(students).where(eq(students.teacherId, teacherId));
  }

  async getStudentById(id: number): Promise<Student | undefined> {
    const result = await db.select().from(students).where(eq(students.id, id));
    return result[0];
  }

  async createStudent(student: InsertStudent): Promise<Student> {
    const result = await db.insert(students).values(student).returning();
    return result[0];
  }

  async updateStudent(id: number, student: Partial<InsertStudent>): Promise<Student | undefined> {
    const result = await db.update(students).set(student).where(eq(students.id, id)).returning();
    return result[0];
  }

  async deleteStudent(id: number): Promise<boolean> {
    const result = await db.delete(students).where(eq(students.id, id)).returning();
    return result.length > 0;
  }

  // Version History
  async createVersionRecord(record: InsertVersionHistory): Promise<VersionHistory> {
    const result = await db.insert(versionHistory).values(record).returning();
    return result[0];
  }

  async getVersionHistory(entityType: string, entityId: number): Promise<VersionHistory[]> {
    return await db.select()
      .from(versionHistory)
      .where(and(
        eq(versionHistory.entityType, entityType),
        eq(versionHistory.entityId, entityId)
      ))
      .orderBy(desc(versionHistory.id));
  }

  async getAllVersionHistory(limit: number = 50): Promise<VersionHistory[]> {
    return await db.select()
      .from(versionHistory)
      .orderBy(desc(versionHistory.id))
      .limit(limit);
  }

  async getVersionById(id: number): Promise<VersionHistory | undefined> {
    const result = await db.select().from(versionHistory).where(eq(versionHistory.id, id));
    return result[0];
  }

  async revertToVersion(versionId: number, changedBy: string): Promise<boolean> {
    const version = await this.getVersionById(versionId);
    if (!version) return false;

    const now = new Date().toISOString();

    if (version.entityType === "student") {
      if (version.action === "delete" && version.previousData) {
        const data = version.previousData as Student;
        
        if (!data.name || !data.class || !data.type || !data.count || 
            !data.accuracy || !data.followUp || !data.reinforcement || !data.teacherId) {
          return false;
        }
        
        const existingStudent = await this.getStudentById(data.id);
        
        if (existingStudent) {
          return false;
        }
        
        const restored = await db.insert(students).values({
          name: data.name,
          class: data.class,
          type: data.type,
          count: data.count,
          accuracy: data.accuracy,
          followUp: data.followUp,
          reinforcement: data.reinforcement,
          teacherId: data.teacherId,
        }).returning();
        
        if (restored[0]) {
          await this.createVersionRecord({
            entityType: "student",
            entityId: restored[0].id,
            action: "revert",
            previousData: null,
            newData: restored[0],
            changedBy,
            changedAt: now,
            description: `استعادة الطالب المحذوف: ${data.name}`,
          });
        }
        return true;
      } else if (version.action === "update" && version.previousData) {
        const data = version.previousData as Student;
        
        if (!data.name || !data.class || !data.type || !data.count || 
            !data.accuracy || !data.followUp || !data.reinforcement || !data.teacherId) {
          return false;
        }
        
        const current = await this.getStudentById(version.entityId);
        if (!current) {
          return false;
        }
        
        const updated = await db.update(students).set({
          name: data.name,
          class: data.class,
          type: data.type,
          count: data.count,
          accuracy: data.accuracy,
          followUp: data.followUp,
          reinforcement: data.reinforcement,
          teacherId: data.teacherId,
        }).where(eq(students.id, version.entityId)).returning();
        
        if (updated[0]) {
          await this.createVersionRecord({
            entityType: "student",
            entityId: version.entityId,
            action: "revert",
            previousData: current,
            newData: updated[0],
            changedBy,
            changedAt: now,
            description: `استعادة بيانات الطالب: ${data.name}`,
          });
        }
        return true;
      } else if (version.action === "create") {
        const current = await this.getStudentById(version.entityId);
        if (current) {
          await db.delete(students).where(eq(students.id, version.entityId));
          await this.createVersionRecord({
            entityType: "student",
            entityId: version.entityId,
            action: "revert",
            previousData: current,
            newData: null,
            changedBy,
            changedAt: now,
            description: `حذف الطالب: ${current.name}`,
          });
        }
        return true;
      }
    }

    return false;
  }
}

export const storage = new DatabaseStorage();
