import { db } from "./db";
import { students, teachers, sheets } from "@shared/schema";
import reportData from "../client/src/data/report-data.json";

export async function autoSeedIfEmpty() {
  try {
    const existingSheets = await db.select().from(sheets);
    
    if (existingSheets.length > 0) {
      console.log("Database already has data, skipping auto-seed");
      return;
    }

    console.log("Database is empty, starting auto-seed...");

    for (const sheetData of reportData.sheets) {
      const [sheet] = await db
        .insert(sheets)
        .values({ name: sheetData.name })
        .returning();
      
      console.log(`Created sheet: ${sheet.name}`);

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

    console.log("Auto-seed completed successfully!");
  } catch (error) {
    console.error("Auto-seed error:", error);
  }
}
