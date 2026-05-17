import { sql } from "drizzle-orm";
import { pgTable, text, varchar, serial, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Students table
export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  class: text("class").notNull(),
  type: text("type").notNull(),
  count: text("count").notNull(),
  accuracy: text("accuracy").notNull(),
  followUp: text("follow_up").notNull(),
  reinforcement: text("reinforcement").notNull(),
  teacherId: integer("teacher_id").notNull(),
});

export const insertStudentSchema = createInsertSchema(students).omit({ id: true });
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof students.$inferSelect;

// Teachers table
export const teachers = pgTable("teachers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  sheetId: integer("sheet_id").notNull(),
  portfolio: jsonb("portfolio").$type<{
    worksheets: string;
    tests: string;
    projects: string;
    performanceTasks: string;
  }>(),
});

export const insertTeacherSchema = createInsertSchema(teachers).omit({ id: true });
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type Teacher = typeof teachers.$inferSelect;

// Sheets (Subjects) table
export const sheets = pgTable("sheets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  semester: text("semester").notNull().default("1"),
});

export const insertSheetSchema = createInsertSchema(sheets).omit({ id: true });
export type InsertSheet = z.infer<typeof insertSheetSchema>;
export type Sheet = typeof sheets.$inferSelect;

// Version history table for tracking changes
export const versionHistory = pgTable("version_history", {
  id: serial("id").primaryKey(),
  entityType: text("entity_type").notNull(), // 'student', 'teacher', 'sheet'
  entityId: integer("entity_id").notNull(),
  action: text("action").notNull(), // 'create', 'update', 'delete'
  previousData: jsonb("previous_data"),
  newData: jsonb("new_data"),
  changedBy: text("changed_by").notNull(),
  changedAt: text("changed_at").notNull(),
  description: text("description"),
});

export const insertVersionHistorySchema = createInsertSchema(versionHistory).omit({ id: true });
export type InsertVersionHistory = z.infer<typeof insertVersionHistorySchema>;
export type VersionHistory = typeof versionHistory.$inferSelect;
