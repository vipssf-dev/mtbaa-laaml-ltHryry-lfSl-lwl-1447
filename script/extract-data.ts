
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

const filePath = path.join(process.cwd(), 'attached_assets', 'متابعة_الأعمال_الكتابية_-_للعام_1447_1765186867749.xlsx');
const outputPath = path.join(process.cwd(), 'client', 'src', 'data', 'report-data.json');

// Ensure directory exists
if (!fs.existsSync(path.dirname(outputPath))) {
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
}

function cleanStr(str: any): string {
  return str ? String(str).trim() : '';
}

try {
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  
  const extractedData = {
    generatedAt: new Date().toISOString(),
    sheets: [] as any[]
  };

  workbook.SheetNames.forEach(sheetName => {
    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    
    const sheetData = {
      name: sheetName,
      teachers: [] as any[]
    };

    // We scan for "اسم المعلم" to find blocks
    // There are typically two blocks per row section: Left (col 0) and Right (col 9)
    
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      if (!row) continue;

      // Check Left Block (Col 0)
      if (cleanStr(row[0]) === 'اسم المعلم') {
        const teacherData = extractBlock(rows, r, 0);
        if (teacherData) sheetData.teachers.push(teacherData);
      }

      // Check Right Block (Col 9)
      if (cleanStr(row[9]) === 'اسم المعلم') {
        const teacherData = extractBlock(rows, r, 9);
        if (teacherData) sheetData.teachers.push(teacherData);
      }
    }
    
    if (sheetData.teachers.length > 0) {
      extractedData.sheets.push(sheetData);
    }
  });

  fs.writeFileSync(outputPath, JSON.stringify(extractedData, null, 2));
  console.log(`Data extracted to ${outputPath}`);

} catch (error) {
  console.error('Error processing file:', error);
}

function extractBlock(rows: any[][], startRow: number, colOffset: number) {
  try {
    const teacherName = cleanStr(rows[startRow][colOffset + 1]);
    if (!teacherName) return null;

    // Find header row (usually 2 rows down)
    // Row startRow: Teacher Name
    // Row startRow + 1: Headers (m, student name...)
    
    // Actually in the log:
    // Row: [ "اسم المعلم", "Name", ... ]
    // Next Row: [ "م", "أسماء الطلاب", ... ]
    
    let studentRowIndex = startRow + 2; // Assuming 1 row gap or direct?
    // Let's look for "م" or "أسماء الطلاب"
    if (cleanStr(rows[startRow + 1][colOffset]) === 'م') {
      studentRowIndex = startRow + 2;
    } else if (cleanStr(rows[startRow + 2]?.[colOffset]) === 'م') {
      studentRowIndex = startRow + 3;
    }

    const students = [];
    let currentRow = studentRowIndex;
    let portfolio = {};

    // Read students
    while (currentRow < rows.length) {
      const row = rows[currentRow];
      const id = row ? row[colOffset] : null;
      
      // Stop if we hit empty ID or "ملف إنجاز الطالب"
      if (!id || cleanStr(id) === 'ملف إنجاز الطالب') break;

      // Check if it's a number (student ID)
      if (!isNaN(parseInt(String(id)))) {
        students.push({
          id: id,
          name: cleanStr(row[colOffset + 1]),
          class: cleanStr(row[colOffset + 2]), // Assuming class is next
          type: cleanStr(row[colOffset + 3]),
          count: cleanStr(row[colOffset + 4]),
          accuracy: cleanStr(row[colOffset + 5]),
          followUp: cleanStr(row[colOffset + 6]),
          reinforcement: cleanStr(row[colOffset + 7]),
        });
      }
      currentRow++;
    }

    // Look for Portfolio in the next few rows
    // It usually appears after the student list
    // We search a few rows down from where we stopped
    for (let i = currentRow; i < currentRow + 10 && i < rows.length; i++) {
      const row = rows[i];
      if (row && cleanStr(row[colOffset]) === 'ملف إنجاز الطالب') {
        // Headers are in this row, values in next row
        // Headers: [ "ملف إنجاز الطالب", null, "أوراق العمل", "الاختبارات", "المشاريع", "المهام الأدائية" ] (based on previous log)
        // Actually log showed: 
        // Row: [ "ملف إنجاز الطالب", "أوراق العمل", "الاختبارات", "المشاريع", "المهام الأدائية" ] (indices might vary)
        
        // Let's get values from i+1
        const valRow = rows[i + 1];
        if (valRow) {
           // Based on log:
           // Header: [ ... "أوراق العمل", "الاختبارات", ... ]
           // It seems mapping is not strictly by column index but by relative position
           // ColOffset + 2 is "أوراق العمل"?
           // Let's just grab by index based on visual block width of ~8 columns
           
           portfolio = {
             worksheets: cleanStr(valRow[colOffset + 2]),
             tests: cleanStr(valRow[colOffset + 3]), // Guessing offset
             projects: cleanStr(valRow[colOffset + 4]),
             performanceTasks: cleanStr(valRow[colOffset + 5])
           };
           
           // Refined guess based on log:
           // Header row: [ "ملف إنجاز الطالب", null, "أوراق العمل", "الاختبارات", "المشاريع", "المهام الأدائية" ]
           // Values row: [ null, null, "ممتاز", "ممتاز", ... ]
        }
        break;
      }
    }

    return {
      name: teacherName,
      students,
      portfolio
    };

  } catch (e) {
    console.error("Error parsing block", e);
    return null;
  }
}
