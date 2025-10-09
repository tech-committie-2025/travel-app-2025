"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('[seed] started');
    const tokyoStation = await prisma.station.upsert({
        where: { id: "tokyo" },
        update: {},
        create: { id: "tokyo", name: "東京駅", city: "千代田区", lat: 35.681236, lng: 139.767125 },
    });
    const shibuyaStation = await prisma.station.upsert({
        where: { id: "shibuya" },
        update: {},
        create: { id: "shibuya", name: "渋谷駅", city: "渋谷区", lat: 35.658034, lng: 139.701636 },
    });
    const uenoStation = await prisma.station.upsert({
        where: { id: "ueno" },
        update: {},
        create: { id: "ueno", name: "上野駅", city: "台東区", lat: 35.713768, lng: 139.777254 },
    });
    const yokohamaStation = await prisma.station.upsert({
        where: { id: "yokohama" },
        update: {},
        create: { id: "yokohama", name: "横浜駅", city: "横浜市西区", lat: 35.465833, lng: 139.622778 },
    });
    await prisma.place.createMany({
        data: [
            {
                name: "東京タワー",
                city: "港区",
                lat: 35.6586,
                lng: 139.7454,
                estMinutes: 20,
                priceYen: 500,
                categoryInternal: "LANDMARK",
                categoryRaw: "tourism=attraction",
                nearestStationId: tokyoStation.id,
            },
            {
                name: "スカイツリー",
                city: "墨田区",
                lat: 35.7101,
                lng: 139.8107,
                estMinutes: 35,
                priceYen: 800,
                categoryInternal: "LANDMARK",
                categoryRaw: "tourism=attraction",
                nearestStationId: uenoStation.id,
            },
        ],
    });
    await prisma.place.createMany({
        data: [
            {
                name: "ららぽーと横浜",
                city: "横浜市都筑区",
                lat: 35.5304,
                lng: 139.5672,
                estMinutes: 45,
                priceYen: 700,
                categoryInternal: "MALL",
                categoryRaw: "shop=mall",
                nearestStationId: yokohamaStation.id,
            },
            {
                name: "渋谷ヒカリエ",
                city: "渋谷区",
                lat: 35.6595,
                lng: 139.7038,
                estMinutes: 15,
                priceYen: 300,
                categoryInternal: "MALL",
                categoryRaw: "shop=department_store",
                nearestStationId: shibuyaStation.id,
            },
        ],
    });
    await prisma.place.createMany({
        data: [
            {
                name: "代々木公園",
                city: "渋谷区",
                lat: 35.6717,
                lng: 139.6949,
                estMinutes: 30,
                priceYen: 400,
                categoryInternal: "PARK",
                categoryRaw: "leisure=park",
                nearestStationId: shibuyaStation.id,
            },
            {
                name: "山下公園",
                city: "横浜市中区",
                lat: 35.4433,
                lng: 139.6500,
                estMinutes: 50,
                priceYen: 900,
                categoryInternal: "PARK",
                categoryRaw: "leisure=park",
                nearestStationId: yokohamaStation.id,
            },
        ],
    });
    await prisma.place.createMany({
        data: [
            {
                name: "国立科学博物館",
                city: "台東区",
                lat: 35.7160,
                lng: 139.7760,
                estMinutes: 25,
                priceYen: 600,
                categoryInternal: "MUSEUM",
                categoryRaw: "tourism=museum",
                nearestStationId: uenoStation.id,
            },
            {
                name: "横浜美術館",
                city: "横浜市西区",
                lat: 35.4540,
                lng: 139.6381,
                estMinutes: 40,
                priceYen: 700,
                categoryInternal: "MUSEUM",
                categoryRaw: "tourism=museum",
                nearestStationId: yokohamaStation.id,
            },
        ],
    });
    console.log('[seed] finished');
}
main()
    .then(async () => {
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
//# sourceMappingURL=seed.js.map