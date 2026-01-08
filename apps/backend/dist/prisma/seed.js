"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const stations_1 = require("./seed-data/stations");
const edges_1 = require("./seed-data/edges");
const places_1 = require("./seed-data/places");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('[seed] start');
    await prisma.stationEdge.deleteMany();
    await prisma.place.deleteMany();
    await prisma.station.deleteMany();
    await prisma.station.createMany({
        data: [...stations_1.stations],
    });
    await prisma.stationEdge.createMany({
        data: [...edges_1.stationEdges],
    });
    await prisma.place.createMany({
        data: [...places_1.places],
    });
    const [st, ed, pl] = await Promise.all([
        prisma.station.count(),
        prisma.stationEdge.count(),
        prisma.place.count(),
    ]);
    console.log(`[seed] done: stations=${st}, edges=${ed}, places=${pl}`);
}
main()
    .catch((e) => {
    console.error('[seed] failed:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map