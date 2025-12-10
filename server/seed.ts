import { db } from "./db";
import { students, teachers, sheets } from "@shared/schema";
import reportData from "../client/src/data/report-data.json";

async function seed() {
  console.log("🌱 Starting database seed...");

  try {
    // Insert all sheets
    for (const sheetData of reportData.sheets) {
      const [sheet] = await db
        .insert(sheets)
        .values({ name: sheetData.name })
        .returning();
      
      console.log(`✓ Created sheet: ${sheet.name}`);

      // Insert all teachers for this sheet
      for (const teacherData of sheetData.teachers) {
        const [teacher] = await db
          .insert(teachers)
          .values({
            name: teacherData.name,
            sheetId: sheet.id,
            portfolio: teacherData.portfolio,
          })
          .returning();
        
        console.log(`  ✓ Created teacher: ${teacher.name}`);

        // Insert all students for this teacher (skip empty ones)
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

    console.log("✅ Database seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

seed()
  .then(() => process.exit(0))
  .catch(() => process.exit(1));
