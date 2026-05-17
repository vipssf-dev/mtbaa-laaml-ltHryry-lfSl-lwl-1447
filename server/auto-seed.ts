import { db } from "./db";
import { students, teachers, sheets } from "@shared/schema";
import { eq } from "drizzle-orm";
import reportData from "../client/src/data/report-data.json";

async function seedSemesterWithStudents(semester: string) {
  for (const sheetData of reportData.sheets) {
    const [sheet] = await db
      .insert(sheets)
      .values({ name: sheetData.name, semester })
      .returning();

    console.log(`Created sheet: ${sheet.name} (الفصل ${semester})`);

    for (const teacherData of sheetData.teachers) {
      const [teacher] = await db
        .insert(teachers)
        .values({
          name: teacherData.name,
          sheetId: sheet.id,
          portfolio: teacherData.portfolio,
        })
        .returning();

      for (const studentData of teacherData.students) {
        if (studentData.name && studentData.name.trim() !== "") {
          await db.insert(students).values({
            name: studentData.name,
            class: studentData.class,
            type: studentData.type,
            count: studentData.count,
            accuracy: studentData.accuracy,
            followUp: studentData.followUp,
            reinforcement: studentData.reinforcement,
            teacherId: teacher.id,
          });
        }
      }
    }
  }
}

async function seedSemesterTeachersOnly(semester: string) {
  for (const sheetData of reportData.sheets) {
    const [sheet] = await db
      .insert(sheets)
      .values({ name: sheetData.name, semester })
      .returning();

    console.log(`Created sheet: ${sheet.name} (الفصل ${semester})`);

    for (const teacherData of sheetData.teachers) {
      await db.insert(teachers).values({
        name: teacherData.name,
        sheetId: sheet.id,
        portfolio: teacherData.portfolio,
      });
    }
  }
}

export async function autoSeedIfEmpty() {
  try {
    const existingSheets = await db.select().from(sheets);

    if (existingSheets.length > 0) {
      console.log("Database already has data, skipping auto-seed");

      // Check if semester 2 data exists; seed teachers-only if missing
      const sem2Sheets = existingSheets.filter(s => s.semester === "2");
      if (sem2Sheets.length === 0) {
        console.log("Seeding semester 2 teachers (no students)...");
        await seedSemesterTeachersOnly("2");
        console.log("Semester 2 seed completed!");
      }
      return;
    }

    console.log("Database is empty, starting auto-seed...");
    // Semester 1: full data with students
    await seedSemesterWithStudents("1");
    // Semester 2: teachers only, no students - ready for new entries
    await seedSemesterTeachersOnly("2");
    console.log("Auto-seed completed successfully!");
  } catch (error) {
    console.error("Auto-seed error:", error);
  }
}
