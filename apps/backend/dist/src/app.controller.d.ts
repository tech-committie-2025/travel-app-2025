import { PrismaService } from './prisma.service';
export declare class AppController {
    private prisma;
    constructor(prisma: PrismaService);
    health(): {
        ok: boolean;
        ts: string;
    };
    suggest(maxHours?: string, maxYen?: string): Promise<{
        count: number;
        results: {
            id: string;
            name: string;
            city: string;
            country: string;
            lat: number;
            lng: number;
            priceYen: number;
            hours: number;
            createdAt: Date;
            updatedAt: Date;
        }[];
    }>;
}
