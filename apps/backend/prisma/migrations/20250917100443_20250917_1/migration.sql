/*
  Warnings:

  - A unique constraint covering the columns `[name,city]` on the table `Place` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Place_name_city_key" ON "public"."Place"("name", "city");
