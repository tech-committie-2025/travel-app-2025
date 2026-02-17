/*
  Warnings:

  - You are about to drop the column `category` on the `Place` table. All the data in the column will be lost.
  - You are about to drop the column `country` on the `Place` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Place` table. All the data in the column will be lost.
  - You are about to drop the column `hours` on the `Place` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Place` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Station` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Station` table. All the data in the column will be lost.
  - Added the required column `categoryInternal` to the `Place` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."Place_category_idx";

-- DropIndex
DROP INDEX "public"."Place_estMinutes_idx";

-- DropIndex
DROP INDEX "public"."Place_nearestStationId_idx";

-- DropIndex
DROP INDEX "public"."Place_priceYen_idx";

-- AlterTable
ALTER TABLE "public"."Place" DROP COLUMN "category",
DROP COLUMN "country",
DROP COLUMN "createdAt",
DROP COLUMN "hours",
DROP COLUMN "updatedAt",
ADD COLUMN     "categoryInternal" TEXT NOT NULL,
ADD COLUMN     "categoryRaw" TEXT,
ALTER COLUMN "city" DROP NOT NULL;

-- AlterTable
ALTER TABLE "public"."Station" DROP COLUMN "createdAt",
DROP COLUMN "updatedAt";
