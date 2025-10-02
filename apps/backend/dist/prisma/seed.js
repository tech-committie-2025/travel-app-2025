"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function upsertStation(name, lat, lng, city) {
    return prisma.station.upsert({
        where: { name },
        update: { lat, lng, city },
        create: { name, lat, lng, city },
    });
}
async function main() {
    const kamakura = await upsertStation('鎌倉駅', 35.319, 139.550, '鎌倉');
    const enoshima = await upsertStation('片瀬江ノ島駅', 35.300, 139.484, '藤沢');
    const takao = await upsertStation('高尾山口駅', 35.633, 139.270, '八王子');
    const minato = await upsertStation('みなとみらい駅', 35.455, 139.631, '横浜');
    const yokohama = await upsertStation('横浜駅', 35.466, 139.622, '横浜');
    const places = [
        {
            name: '鶴岡八幡宮',
            category: client_1.PlaceCategory.LANDMARK,
            city: '鎌倉', country: '日本',
            lat: 35.326, lng: 139.556,
            priceYen: 2000, hours: 1.0, estMinutes: 60,
            nearestStationId: kamakura.id,
        },
        {
            name: '江の島シーキャンドル',
            category: client_1.PlaceCategory.LANDMARK,
            city: '藤沢', country: '日本',
            lat: 35.299, lng: 139.480,
            priceYen: 1800, hours: 1.2, estMinutes: 72,
            nearestStationId: enoshima.id,
        },
        {
            name: '高尾山（山頂）',
            category: client_1.PlaceCategory.LANDMARK,
            city: '八王子', country: '日本',
            lat: 35.625, lng: 139.243,
            priceYen: 1500, hours: 1.0, estMinutes: 60,
            nearestStationId: takao.id,
        },
        {
            name: 'MARK IS みなとみらい',
            category: client_1.PlaceCategory.MALL,
            city: '横浜', country: '日本',
            lat: 35.457, lng: 139.634,
            priceYen: 1200, hours: 0.8, estMinutes: 48,
            nearestStationId: minato.id,
        },
        {
            name: '横浜ポルタ',
            category: client_1.PlaceCategory.MALL,
            city: '横浜', country: '日本',
            lat: 35.466, lng: 139.624,
            priceYen: 1000, hours: 0.6, estMinutes: 36,
            nearestStationId: yokohama.id,
        },
        {
            name: '山下公園',
            category: client_1.PlaceCategory.PARK,
            city: '横浜', country: '日本',
            lat: 35.443, lng: 139.649,
            priceYen: 1000, hours: 0.7, estMinutes: 42,
            nearestStationId: yokohama.id,
        },
        {
            name: '横浜美術館',
            category: client_1.PlaceCategory.MUSEUM,
            city: '横浜', country: '日本',
            lat: 35.456, lng: 139.631,
            priceYen: 1200, hours: 0.8, estMinutes: 48,
            nearestStationId: minato.id,
        },
    ];
    for (const p of places) {
        await prisma.place.upsert({
            where: { id: p.name },
            update: p,
            create: p,
        });
    }
}
main().finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map