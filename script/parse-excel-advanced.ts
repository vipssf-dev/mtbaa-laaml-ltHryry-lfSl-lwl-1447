
import * as XLSX from 'xlsx';
import * as fs from 'fs';
import * as path from 'path';

const filePath = path.join(process.cwd(), 'attached_assets', 'متابعة_الأعمال_الكتابية_-_للعام_1447_1765186867749.xlsx');

try {
  const fileBuffer = fs.readFileSync(filePath);
  const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
  
  console.log("Sheets found:", workbook.SheetNames);

  const allData = {};

  workbook.SheetNames.forEach(sheetName => {
    const worksheet = workbook.Sheets[sheetName];
    // Use header:1 to get an array of arrays, which is easier to parse for layout
    const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    allData[sheetName] = rows;
  });
  
  // Output a summary or the full structure if it's not too huge
  console.log(JSON.stringify(allData, null, 2));

} catch (error) {
  console.error('Error reading file:', error);
}
