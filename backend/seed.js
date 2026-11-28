
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  try {
    // Prevent duplicate sample state records
    const existingState = await prisma.state.findUnique({
      where: {
        code: "DEMO-AP"
      }
    });

    if (existingState) {
      console.log("Sample data already exists. Skipping insertion.");
      return;
    }

    // Insert sample geographical hierarchy
    await prisma.state.create({
      data: {
        code: "DEMO-AP",
        name: "Andhra Pradesh",

        districts: {
          create: [
            {
              code: "DEMO-AP-ANANTAPUR",
              name: "Anantapur",

              subDistricts: {
                create: [
                  {
                    code: "DEMO-AP-ANANTAPUR-GOOTY",
                    name: "Gooty",

                    villages: {
                      create: [
                        {
                          code: "DEMO-AP-GOOTY-KOTHACHERUVU",
                          name: "Kothacheruvu"
                        },
                        {
                          code: "DEMO-AP-GOOTY-VILLAGE2",
                          name: "Village2"
                        }
                      ]
                    }
                  }
                ]
              }
            }
          ]
        }
      }
    });

    console.log("Sample geographical data inserted successfully!");
  } catch (error) {
    console.error("Error inserting sample data:", error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
