import { PrismaService } from './prisma.service';
type SortKey = 'price' | 'time';
type SortOrder = 'asc' | 'desc';
export declare class AppController {
    private prisma;
    constructor(prisma: PrismaService);
    health(): {
        ok: boolean;
        ts: string;
    };
    categories(): ("LANDMARK" | "MALL" | "PARK" | "MUSEUM")[];
    stations(q?: string, limit?: string): Promise<{
        id: string;
        name: string;
        city: string | null;
        lat: number;
        lng: number;
    }[]>;
    nearestStation(lat?: string, lng?: string): Promise<any>;
    suggest(maxMinutes?: string, maxYen?: string, categories?: string, limit?: string, offset?: string, sort?: SortKey, order?: SortOrder): Promise<{
        count: number;
        results: {
            id: string;
            name: string;
            category: import("@prisma/client").$Enums.PlaceCategory;
            city: string;
            estMinutes: number;
            priceYen: number;
            nearestStation: {
                id: string;
                name: string;
                city: string | null;
            };
        }[];
    }>;
}
export {};
