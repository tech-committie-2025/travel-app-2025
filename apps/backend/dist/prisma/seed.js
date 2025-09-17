"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const prisma = new client_1.PrismaClient();
async function main() {
    const places = [
        { name: '鎌倉 小町通り', city: '鎌倉', country: '日本', lat: 35.319, lng: 139.550, priceYen: 2000, hours: 1.0 },
        { name: '江ノ島', city: '藤沢', country: '日本', lat: 35.299, lng: 139.480, priceYen: 1800, hours: 1.2 },
        { name: '高尾山', city: '八王子', country: '日本', lat: 35.625, lng: 139.243, priceYen: 1500, hours: 1.0 },
        { name: '横浜 みなとみらい', city: '横浜', country: '日本', lat: 35.457, lng: 139.634, priceYen: 1200, hours: 0.8 }
    ];
    for (const p of places) {
        await prisma.place.upsert({
            where: { name_city: { name: p.name, city: p.city } },
            update: p,
            create: p,
        });
    }
}
main().finally(() => prisma.$disconnect());
//# sourceMappingURL=seed.js.map