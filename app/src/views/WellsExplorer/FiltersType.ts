export const RISK_LEVELS = ['rare', 'low', 'medium', 'high', 'severe'] as const;

export type RiskLevel = typeof RISK_LEVELS[number];

export type FiltersType = {
    wellInUse: boolean;
    flooding: 'any' | 'yes' | 'no';
    staining: 'any' | 'black' | 'red';
    geolocated: boolean;
    hasImages: boolean;
    complete: boolean;
    aboveDepth: number;
    belowDepth: number;
    afterDate: string;
    beforeDate: string;
    ownWells: boolean;
    guestWells: 'only' | 'exclude' | 'any'
    // All levels selected means no risk filtering
    riskLevels: RiskLevel[];
    region: {
        division: string;
        district: string;
        upazila: string;
        union: string;
        mouza: string;
    };
};
