
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("\n========== DATABASE VERIFICATION ==========\n");

  // Identify the actual SQLite database file
  const databaseInfo = await prisma.$queryRawUnsafe(
    "PRAGMA database_list"
  );

  console.log("ACTIVE DATABASE:");
  console.table(databaseInfo);

  // Verify geographical record counts
  const [states, districts, subDistricts, villages] =
    await Promise.all([
      prisma.state.count(),
      prisma.district.count(),
      prisma.subDistrict.count(),
      prisma.village.count()
    ]);

  console.log("\nRECORD COUNTS:");
  console.log("States:", states);
  console.log("Districts:", districts);
  console.log("Subdistricts:", subDistricts);
  console.log("Villages:", villages);

  // Inspect the first five villages with their locations
  const firstVillages = await prisma.village.findMany({
    take: 5,
    orderBy: {
      id: "asc"
    },
    select: {
      id: true,
      name: true,
      code: true,
      subDistrict: {
        select: {
          name: true,
          district: {
            select: {
              name: true,
              state: {
                select: {
                  name: true
                }
              }
            }
          }
        }
      }
    }
  });

  console.log("\nFIRST FIVE VILLAGES:");
  console.dir(firstVillages, {
    depth: null,
    colors: true
  });

  console.log("\n============================================");
}

main()
  .catch((error) => {
    console.error("Verification failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
