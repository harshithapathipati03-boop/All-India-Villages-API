
const XLSX = require("xlsx");
const { PrismaClient } = require("@prisma/client");
const path = require("path");
const fs = require("fs");

const prisma = new PrismaClient();

// ==========================================
// CONFIGURATION
// ==========================================

const DATASET_FOLDER = path.resolve(__dirname, "../dataset");
const BACKEND_FOLDER = path.resolve(__dirname, "..");

const EXCEL_EXTENSIONS = [".xls", ".xlsx", ".ods"];

// ==========================================
// HELPER FUNCTIONS
// ==========================================

function getCellText(row, columnName) {
  const value = row[columnName];

  if (value === undefined || value === null) {
    return "";
  }

  return String(value).trim();
}

function isExcelFile(filename) {
  const extension = path.extname(filename).toLowerCase();

  return (
    EXCEL_EXTENSIONS.includes(extension) &&
    !filename.startsWith("~$")
  );
}

function findDatasetFolder() {
  const folders = [
    DATASET_FOLDER,
    BACKEND_FOLDER
  ];

  for (const folder of folders) {
    if (!fs.existsSync(folder)) {
      continue;
    }

    const files = fs.readdirSync(folder);

    if (files.some(isExcelFile)) {
      return folder;
    }
  }

  throw new Error(
    "No Excel files found inside backend/dataset or backend."
  );
}

// ==========================================
// IMPORT DATA
// ==========================================

async function importData() {
  try {
    console.log("\n======================================");
    console.log("INDIA LOCATION DATA IMPORT");
    console.log("======================================");

    // Find the folder containing Excel files
    const folderPath = findDatasetFolder();

    console.log("Dataset folder:", folderPath);

    const files = fs.readdirSync(folderPath)
      .filter(isExcelFile)
      .sort();

    if (files.length === 0) {
      console.log("No Excel files found.");
      return;
    }

    console.log("Excel files found:", files.length);

    let totalProcessed = 0;
    let totalSkipped = 0;

    // Cache geographical records to avoid repeated upserts
    const stateCache = new Map();
    const districtCache = new Map();
    const subDistrictCache = new Map();

    // ======================================
    // PROCESS EACH EXCEL FILE
    // ======================================

    for (const file of files) {
      console.log("\nProcessing:", file);

      const filePath = path.join(folderPath, file);

      const workbook = XLSX.readFile(filePath);

      if (!workbook.SheetNames.length) {
        console.log("No worksheets found:", file);
        continue;
      }

      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      const rows = XLSX.utils.sheet_to_json(sheet, {
        defval: "",
        raw: false
      });

      console.log("Rows found:", rows.length);

      // ====================================
      // PROCESS EACH ROW
      // ====================================

      let fileProcessed = 0;
      let fileSkipped = 0;

      for (const row of rows) {

        const stateCode = getCellText(row, "MDDS STC");
        const stateName = getCellText(row, "STATE NAME");

        const districtCode = getCellText(row, "MDDS DTC");
        const districtName = getCellText(row, "DISTRICT NAME");

        const subDistrictCode = getCellText(row, "MDDS Sub_DT");
        const subDistrictName = getCellText(row, "SUB-DISTRICT NAME");

        const villageCode = getCellText(row, "MDDS PLCN");
        const villageName = getCellText(row, "Area Name");

        // Validate all required fields
        if (
          !stateCode ||
          !stateName ||
          !districtCode ||
          !districtName ||
          !subDistrictCode ||
          !subDistrictName ||
          !villageCode ||
          !villageName
        ) {
          fileSkipped++;
          totalSkipped++;
          continue;
        }

        // ==================================
        // INSERT OR GET STATE
        // ==================================

        let state = stateCache.get(stateCode);

        if (!state) {
          state = await prisma.state.upsert({
            where: {
              code: stateCode
            },
            update: {},
            create: {
              code: stateCode,
              name: stateName
            }
          });

          stateCache.set(stateCode, state);
        }

        // ==================================
        // INSERT OR GET DISTRICT
        // ==================================

        let district = districtCache.get(districtCode);

        if (!district) {
          district = await prisma.district.upsert({
            where: {
              code: districtCode
            },
            update: {},
            create: {
              code: districtCode,
              name: districtName,
              stateId: state.id
            }
          });

          districtCache.set(districtCode, district);
        }

        // ==================================
        // INSERT OR GET SUBDISTRICT
        // ==================================

        let subDistrict = subDistrictCache.get(subDistrictCode);

        if (!subDistrict) {
          subDistrict = await prisma.subDistrict.upsert({
            where: {
              code: subDistrictCode
            },
            update: {},
            create: {
              code: subDistrictCode,
              name: subDistrictName,
              districtId: district.id
            }
          });

          subDistrictCache.set(subDistrictCode, subDistrict);
        }

        // ==================================
        // INSERT OR GET VILLAGE
        // ==================================

        await prisma.village.upsert({
          where: {
            code: villageCode
          },
          update: {},
          create: {
            code: villageCode,
            name: villageName,
            subDistrictId: subDistrict.id
          }
        });

        fileProcessed++;
        totalProcessed++;

        // Show progress every 5000 records
        if (totalProcessed % 5000 === 0) {
          console.log(
            "Total records processed:",
            totalProcessed
          );
        }
      }

      console.log("File completed:", file);
      console.log("Processed:", fileProcessed);
      console.log("Skipped:", fileSkipped);
    }

    // ======================================
    // FINAL REPORT
    // ======================================

    console.log("\n======================================");
    console.log("IMPORT PROCESS COMPLETED");
    console.log("======================================");

    console.log("Files processed:", files.length);
    console.log("Total records processed:", totalProcessed);
    console.log("Total records skipped:", totalSkipped);

    console.log("======================================");

  } catch (error) {
    console.error("\nIMPORT ERROR:", error);
    process.exitCode = 1;

  } finally {
    await prisma.$disconnect();
  }
}

// ==========================================
// START IMPORT
// ==========================================

importData();
