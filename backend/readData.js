const fs = require("fs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Load JSON data
const data = JSON.parse(fs.readFileSync("./data.json", "utf-8"));

async function insertData() {
  console.log("🚀 Inserting data...");

  const stateMap = {};
  const districtMap = {};
  const subDistrictMap = {};

  for (const item of data) {
    // ✅ HANDLE MISSING DATA
    const stateName = item["STATE NAME"] || "UNKNOWN_STATE";
    const districtName = item["DISTRICT NAME"] || "UNKNOWN_DISTRICT";
    const subDistrictName = item["SUB-DISTRICT NAME"] || "UNKNOWN_SUBDISTRICT";
    const villageName = item["Area Name"] || "UNKNOWN_VILLAGE";

    // Skip completely invalid rows
    if (!stateName || !districtName || !subDistrictName || !villageName) {
      continue;
    }

    try {
      // 1. STATE
      if (!stateMap[stateName]) {
        const state = await prisma.state.create({
          data: {
            name: stateName,
            code: "ST_" + stateName
          }
        });
        stateMap[stateName] = state.id;
      }

      // 2. DISTRICT
      const districtKey = stateName + "_" + districtName;
      if (!districtMap[districtKey]) {
        const district = await prisma.district.create({
          data: {
            name: districtName,
            code: "DT_" + districtName,
            stateId: stateMap[stateName]
          }
        });
        districtMap[districtKey] = district.id;
      }

      // 3. SUB-DISTRICT
      const subDistrictKey = districtKey + "_" + subDistrictName;
      if (!subDistrictMap[subDistrictKey]) {
        const subDistrict = await prisma.subDistrict.create({
          data: {
            name: subDistrictName,
            code: "SD_" + subDistrictName,
            districtId: districtMap[districtKey]
          }
        });
        subDistrictMap[subDistrictKey] = subDistrict.id;
      }

      // 4. VILLAGE
      await prisma.village.create({
        data: {
          name: villageName,
          code: "VL_" + villageName,
          subDistrictId: subDistrictMap[subDistrictKey]
        }
      });

    } catch (err) {
      console.log("❌ Error inserting:", err.message);
    }
  }

  console.log("✅ Data inserted successfully!");
}

insertData()
  .catch(console.error)
  .finally(() => prisma.$disconnect());