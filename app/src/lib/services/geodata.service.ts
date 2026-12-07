import { GetObjectCommand } from '@aws-sdk/client-s3';
import s3, { BUCKET } from '../storage/s3';
import { Feature, Polygon, MultiPolygon, FeatureCollection } from 'geojson';
import { featureEach } from '@turf/meta';
import booleanPointInPolygon from '@turf/boolean-point-in-polygon';
import { point } from '@turf/helpers';
import centroid from '@turf/centroid';
import bbox from '@turf/bbox';
import { randomPoint } from '@turf/random';
import pointsWithinPolygon from '@turf/points-within-polygon';

declare global {
    // eslint-disable-next-line no-var
    var _geodataCache: Map<string, FeatureCollection> | undefined;
}

if (!global._geodataCache) {
    global._geodataCache = new Map();
}

async function loadGeoJSONFromS3(filename: string): Promise<FeatureCollection> {
    const cached = global._geodataCache!.get(filename);
    if (cached) return cached;

    const response = await s3.send(new GetObjectCommand({
        Bucket: BUCKET,
        Key: `geodata/${filename}`,
    }));
    const body = await response.Body?.transformToString();
    if (!body) throw new Error(`Empty response for geodata/${filename}`);
    const data = JSON.parse(body) as FeatureCollection;
    global._geodataCache!.set(filename, data);
    return data;
}

export const GeodataService = {
    async findRegionByLatLon(lat: number, lon: number): Promise<{
        division: string;
        district: string;
        upazila: string;
        union: string;
        mouza: string;
    } | null> {
        const pt = point([lon, lat]);
        const upazilas = await loadGeoJSONFromS3('intersected_upazilas.geojson');

        let division: string | undefined;
        let district: string | undefined;
        let upazila: string | undefined;

        featureEach(upazilas, (feat: any) => {
            if (booleanPointInPolygon(pt, feat)) {
                division = feat.properties.div;
                district = feat.properties.dis;
                upazila = feat.properties.upa;
            }
        });

        if (!division || !district || !upazila) return null;

        let mouzaData: FeatureCollection;
        try {
            mouzaData = await loadGeoJSONFromS3(`mouza-by-upazila/${division}-${district}-${upazila}.geojson`);
        } catch {
            return null;
        }

        let union: string | undefined;
        let mouza: string | undefined;

        featureEach(mouzaData, (feat: any) => {
            if (booleanPointInPolygon(pt, feat)) {
                union = feat.properties.uni;
                mouza = feat.properties.mou;
            }
        });

        if (!union || !mouza) return null;

        return { division, district, upazila, union, mouza };
    },

    async getLatLonFromRegion(
        region: { division: string; district: string; upazila: string; union: string; mouza: string },
        randomizeWithinRegion = false,
    ): Promise<[number, number] | undefined> {
        const { division, district, upazila, union, mouza } = region;

        let mouzaData: FeatureCollection;
        try {
            mouzaData = await loadGeoJSONFromS3(`mouza-by-upazila/${division}-${district}-${upazila}.geojson`);
        } catch {
            return undefined;
        }

        for (const feat of mouzaData.features) {
            if (feat.properties?.uni === union && feat.properties?.mou === mouza) {
                if (randomizeWithinRegion) {
                    const geom = feat.geometry;
                    if (geom && (geom.type === 'Polygon' || geom.type === 'MultiPolygon')) {
                        const [minX, minY, maxX, maxY] = bbox(feat);

                        for (let i = 0; i < 10; i++) {
                            const candidates = randomPoint(1, { bbox: [minX, minY, maxX, maxY] });
                            const within = pointsWithinPolygon(candidates, feat as Feature<Polygon | MultiPolygon>);
                            const coords = within.features[0]?.geometry?.coordinates;

                            if (coords && typeof coords[0] === 'number' && typeof coords[1] === 'number') {
                                return [coords[1], coords[0]];
                            }
                        }
                    }
                }

                const c = centroid(feat);
                const coords = c.geometry?.coordinates;
                if (coords && typeof coords[0] === 'number' && typeof coords[1] === 'number') {
                    return [coords[1], coords[0]];
                }

                return undefined;
            }
        }

        return undefined;
    },
};
