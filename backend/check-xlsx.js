const XLSX = require("xlsx");

console.log("SheetJS version:", XLSX.version);
console.log("Read Excel file:", typeof XLSX.readFile);
console.log("Convert worksheet to JSON:", typeof XLSX.utils.sheet_to_json);

if (
  typeof XLSX.readFile === "function" &&
  typeof XLSX.utils.sheet_to_json === "function"
) {
  console.log("Excel functionality is available.");
} else {
  console.error("Excel functionality check failed.");
  process.exitCode = 1;
}