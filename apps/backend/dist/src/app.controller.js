"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma.service");
const client_1 = require("@prisma/client");
const geo_1 = require("./utils/geo");
let AppController = class AppController {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    health() {
        return { ok: true, ts: new Date().toISOString() };
    }
    categories() {
        return Object.values(client_1.PlaceCategory);
    }
    async stations(q, limit) {
        const take = Math.min(parseInt(limit ?? '20'), 50);
        const where = q
            ? { name: { contains: q, mode: 'insensitive' } }
            : {};
        const list = await this.prisma.station.findMany({
            where, take, orderBy: { name: 'asc' },
        });
        return list.map(s => ({ id: s.id, name: s.name, city: s.city, lat: s.lat, lng: s.lng }));
    }
    async nearestStation(lat, lng) {
        if (!lat || !lng)
            return { error: 'lat,lng required' };
        const stations = await this.prisma.station.findMany({ take: 200 });
        let best = null;
        for (const s of stations) {
            const d = (0, geo_1.haversineKm)(parseFloat(lat), parseFloat(lng), s.lat, s.lng);
            if (!best || d < best.distKm)
                best = { id: s.id, name: s.name, city: s.city, distKm: d };
        }
        return best;
    }
    async suggest(maxMinutes, maxYen, categories, limit, offset, sort, order) {
        const minutes = maxMinutes ? parseInt(maxMinutes) : undefined;
        const yen = maxYen ? parseInt(maxYen) : undefined;
        const parsedCategories = categories
            ? categories.split(',').map(s => s.trim()).filter(Boolean)
            : undefined;
        const where = {};
        if (minutes !== undefined)
            where.estMinutes = { lte: minutes };
        if (yen !== undefined)
            where.priceYen = { lte: yen };
        if (parsedCategories?.length) {
            where.category = { in: parsedCategories };
        }
        const sortKey = sort ?? 'price';
        const sortOrder = order ?? 'asc';
        const orderBy = sortKey === 'time'
            ? [{ estMinutes: sortOrder }]
            : [{ priceYen: sortOrder }, { estMinutes: 'asc' }];
        const take = Math.min(parseInt(limit ?? '50'), 100);
        const skip = Math.max(parseInt(offset ?? '0'), 0);
        const [count, results] = await this.prisma.$transaction([
            this.prisma.place.count({ where }),
            this.prisma.place.findMany({
                where,
                include: { nearestStation: true },
                orderBy: [{ priceYen: 'asc' }, { estMinutes: 'asc' }],
                take,
                skip,
            }),
        ]);
        return {
            count,
            results: results.map(r => ({
                id: r.id,
                name: r.name,
                category: r.category,
                city: r.city,
                estMinutes: r.estMinutes,
                priceYen: r.priceYen,
                nearestStation: {
                    id: r.nearestStation.id,
                    name: r.nearestStation.name,
                    city: r.nearestStation.city,
                },
            })),
        };
    }
};
exports.AppController = AppController;
__decorate([
    (0, common_1.Get)('health'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "health", null);
__decorate([
    (0, common_1.Get)('categories'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AppController.prototype, "categories", null);
__decorate([
    (0, common_1.Get)('stations'),
    __param(0, (0, common_1.Query)('q')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "stations", null);
__decorate([
    (0, common_1.Get)('stations/nearest'),
    __param(0, (0, common_1.Query)('lat')),
    __param(1, (0, common_1.Query)('lng')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "nearestStation", null);
__decorate([
    (0, common_1.Get)('suggest'),
    __param(0, (0, common_1.Query)('maxMinutes')),
    __param(1, (0, common_1.Query)('maxYen')),
    __param(2, (0, common_1.Query)('categories')),
    __param(3, (0, common_1.Query)('limit')),
    __param(4, (0, common_1.Query)('offset')),
    __param(5, (0, common_1.Query)('sort')),
    __param(6, (0, common_1.Query)('order')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], AppController.prototype, "suggest", null);
exports.AppController = AppController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AppController);
//# sourceMappingURL=app.controller.js.map