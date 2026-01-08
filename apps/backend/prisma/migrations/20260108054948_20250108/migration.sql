-- DropIndex
DROP INDEX "public"."Station_name_key";

-- DropEnum
DROP TYPE "public"."PlaceCategory";

-- CreateTable
CREATE TABLE "public"."StationEdge" (
    "id" TEXT NOT NULL,
    "fromId" TEXT NOT NULL,
    "toId" TEXT NOT NULL,
    "minutes" INTEGER NOT NULL,
    "priceYen" INTEGER NOT NULL,
    "bidirectional" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "StationEdge_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StationEdge_fromId_idx" ON "public"."StationEdge"("fromId");

-- CreateIndex
CREATE INDEX "StationEdge_toId_idx" ON "public"."StationEdge"("toId");

-- CreateIndex
CREATE UNIQUE INDEX "StationEdge_fromId_toId_key" ON "public"."StationEdge"("fromId", "toId");

-- CreateIndex
CREATE INDEX "Place_nearestStationId_idx" ON "public"."Place"("nearestStationId");

-- CreateIndex
CREATE INDEX "Place_categoryInternal_idx" ON "public"."Place"("categoryInternal");

-- CreateIndex
CREATE INDEX "Station_name_idx" ON "public"."Station"("name");

-- AddForeignKey
ALTER TABLE "public"."StationEdge" ADD CONSTRAINT "StationEdge_fromId_fkey" FOREIGN KEY ("fromId") REFERENCES "public"."Station"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."StationEdge" ADD CONSTRAINT "StationEdge_toId_fkey" FOREIGN KEY ("toId") REFERENCES "public"."Station"("id") ON DELETE CASCADE ON UPDATE CASCADE;
