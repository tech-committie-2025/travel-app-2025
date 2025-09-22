/*
  Warnings:

  - Added the required column `category` to the `Place` table without a default value. This is not possible if the table is not empty.
  - Added the required column `estMinutes` to the `Place` table without a default value. This is not possible if the table is not empty.
  - Added the required column `nearestStationId` to the `Place` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."PlaceCategory" AS ENUM ('LANDMARK', 'MALL');

-- DropIndex
DROP INDEX "public"."Place_name_city_key";

-- AlterTable
ALTER TABLE "public"."Place" ADD COLUMN     "category" "public"."PlaceCategory" NOT NULL,
ADD COLUMN     "estMinutes" INTEGER NOT NULL,
ADD COLUMN     "nearestStationId" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "public"."Station" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "city" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Station_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Station_name_key" ON "public"."Station"("name");

-- CreateIndex
CREATE INDEX "Place_category_idx" ON "public"."Place"("category");

-- CreateIndex
CREATE INDEX "Place_nearestStationId_idx" ON "public"."Place"("nearestStationId");

-- CreateIndex
CREATE INDEX "Place_estMinutes_idx" ON "public"."Place"("estMinutes");

-- CreateIndex
CREATE INDEX "Place_priceYen_idx" ON "public"."Place"("priceYen");

-- AddForeignKey
ALTER TABLE "public"."Place" ADD CONSTRAINT "Place_nearestStationId_fkey" FOREIGN KEY ("nearestStationId") REFERENCES "public"."Station"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
