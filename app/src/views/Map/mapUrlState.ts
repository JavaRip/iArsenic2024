import type { DateRange, DepthRange, RiskFilter } from './Map';

// Param names match the Wells Explorer where the filters overlap

export const MAX_DEPTH = 500;

export const DEFAULT_VIEW: MapView = { lat: 23.8041, lng: 90.4152, zoom: 7 };

const RISK_KEYS = ['rare', 'low', 'medium', 'high', 'severe'] as const;

export type MapView = { lat: number, lng: number, zoom: number }

export interface MapUrlState {
    view: MapView
    drinkingOnly: boolean
    geolocatedOnly: boolean
    riskFilter: RiskFilter
    dateRange: DateRange
    depthRange: DepthRange
}

function num(sp: URLSearchParams, key: string, fallback: number): number {
    const raw = sp.get(key);
    if (raw == null || raw === '') return fallback;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
}

export function parseMapUrlState(search: string): MapUrlState {
    const sp = new URLSearchParams(search);
    const risk = sp.get('risk')?.split(',');

    return {
        view: {
            lat: num(sp, 'lat', DEFAULT_VIEW.lat),
            lng: num(sp, 'lng', DEFAULT_VIEW.lng),
            zoom: num(sp, 'zoom', DEFAULT_VIEW.zoom),
        },
        drinkingOnly: sp.get('wellInUse') === 'true',
        geolocatedOnly: sp.get('geolocated') === 'true',
        riskFilter: {
            rare: risk ? risk.includes('rare') : true,
            low: risk ? risk.includes('low') : true,
            medium: risk ? risk.includes('medium') : true,
            high: risk ? risk.includes('high') : true,
            severe: risk ? risk.includes('severe') : true,
            unknown: true,
        },
        dateRange: {
            from: sp.get('afterDate') ?? '',
            to: sp.get('beforeDate') ?? '',
        },
        depthRange: {
            from: num(sp, 'aboveDepth', 0),
            to: num(sp, 'belowDepth', MAX_DEPTH),
        },
    };
}

// Defaults are left out so a plain /map link stays clean
export function serializeMapUrlState(state: MapUrlState, keep: URLSearchParams): string {
    const params = new URLSearchParams();

    // Preserve params the map doesn't own, e.g. ?highlight=<wellId>
    const highlight = keep.get('highlight');
    if (highlight) params.set('highlight', highlight);

    const { view } = state;
    if (
        view.lat !== DEFAULT_VIEW.lat ||
        view.lng !== DEFAULT_VIEW.lng ||
        view.zoom !== DEFAULT_VIEW.zoom
    ) {
        params.set('lat', view.lat.toFixed(5));
        params.set('lng', view.lng.toFixed(5));
        params.set('zoom', String(view.zoom));
    }

    if (state.drinkingOnly) params.set('wellInUse', 'true');
    if (state.geolocatedOnly) params.set('geolocated', 'true');

    const risk = RISK_KEYS.filter(k => state.riskFilter[k]);
    if (risk.length < RISK_KEYS.length) params.set('risk', risk.join(','));

    if (state.dateRange.from) params.set('afterDate', state.dateRange.from);
    if (state.dateRange.to) params.set('beforeDate', state.dateRange.to);
    if (state.depthRange.from > 0) params.set('aboveDepth', String(state.depthRange.from));
    if (state.depthRange.to < MAX_DEPTH) params.set('belowDepth', String(state.depthRange.to));

    return params.toString();
}
