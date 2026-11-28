/*
  Warnings:

  - You are about to drop the `State` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `SubDistrict` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the column `code` on the `District` table. All the data in the column will be lost.
  - You are about to drop the column `stateId` on the `District` table. All the data in the column will be lost.
  - You are about to drop the column `code` on the `Village` table. All the data in the column will be lost.
  - You are about to drop the column `subDistrictId` on the `Village` table. All the data in the column will be lost.
  - Added the required column `subdistrictId` to the `Village` table without a default value. This is not possible if the table is not empty.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "State";
PRAGMA foreign_keys=on;

-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "SubDistrict";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "Subdistrict" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "districtId" INTEGER NOT NULL,
    CONSTRAINT "Subdistrict_districtId_fkey" FOREIGN KEY ("districtId") REFERENCES "District" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_District" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL
);
INSERT INTO "new_District" ("id", "name") SELECT "id", "name" FROM "District";
DROP TABLE "District";
ALTER TABLE "new_District" RENAME TO "District";
CREATE TABLE "new_Village" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "subdistrictId" INTEGER NOT NULL,
    CONSTRAINT "Village_subdistrictId_fkey" FOREIGN KEY ("subdistrictId") REFERENCES "Subdistrict" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Village" ("id", "name") SELECT "id", "name" FROM "Village";
DROP TABLE "Village";
ALTER TABLE "new_Village" RENAME TO "Village";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
