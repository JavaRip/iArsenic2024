import { v4 as uuid4 } from 'uuid';
import { AbstractToken, ModelMessageCode, User, Well, WellSchema } from '@/models';
import { WellRepo, WellFilters, WellFilterResult } from '../repositories';
import { KnownError } from '../errors';
import getSignedUrl from '../storage/signedUrl';
import { deleteFileFromBucket } from '../storage/deleteFileFromBucket';
import { QueryTuple } from '../types';
import produceEstimate from './prediction/produceEstimate';
import { GeodataService } from './geodata.service';
import { ActionItemService } from './actionItem.service';

function modelEstimateToRiskAssesment(modelEstimate: ModelMessageCode) {
    switch (modelEstimate) {
        case 0: return 2.5;
        case 1: return 0.5;
        case 2:
        case 3: return 1.5;
        case 4:
        case 5: return 2.5;
        case 6: return 3.5;
        case 7:
        case 8: return 4.5;
        default: return 2.5;
    }
}

export const WellService = {
    async createWell(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        data: Partial<Well> = {}
    ): Promise<Well> {
        const userId = auth.user.type === 'guest' ? 'guest' : auth.user.id;

        const well: any = {
            id: uuid4(),
            createdAt: new Date(),
            userId,
            ...data,
        };

        well.geolocated = Array.isArray(well.geolocation) && well.geolocation.length === 2 && typeof well.geolocation[0] === 'number' && typeof well.geolocation[1] === 'number';
        well.hasImages = Array.isArray(well.imagePaths) && well.imagePaths.length > 0;
        well.complete = (well.wellInUse !== undefined && !!well.division && !!well.district && !!well.upazila && !!well.union && !!well.mouza && typeof well.depth === 'number' && typeof well.flooding === 'boolean' && !!well.staining);

        const validatedWell = WellSchema.parse(well);
        const newWell = await WellRepo.create(validatedWell);

        await ActionItemService.createActionItem(auth, {
            createdAt: new Date(),
            message: 'Well created',
            resourceId: newWell.id,
            type: 'data-event',
            userId: auth.user.type === 'guest' ? 'guest' : auth.user.id,
        });

        return newWell;
    },

    async getUserWells(userId: string): Promise<Well[]> {
        return await WellRepo.getByQuery([['userId', '==', userId]]);
    },

    async getWellById(_auth: any, wellId: string): Promise<Well> {
        const well = await WellRepo.findById(wellId);
        if (!well) throw new KnownError({ message: 'Well not found', code: 404, name: 'WellNotFoundError' });
        return WellSchema.parse(well);
    },

    async updateWell(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        wellId: string,
        wellUpdates: Partial<Well>,
    ): Promise<Well> {
        const well = await WellRepo.findById(wellId);
        if (!well) throw new KnownError({ message: 'Well not found', code: 404, name: 'WellNotFoundError' });

        if (well.userId !== 'guest') {
            if (auth.user.type !== 'guest' && well.userId !== (auth.user as User).id) {
                if (auth.user.type !== 'admin') throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
            }
        }

        let mouzaGeolocation: [number, number] | undefined = undefined;
        if (wellUpdates.mouza != null) {
            const division = wellUpdates.division || well.division;
            const district = wellUpdates.district || well.district;
            const upazila = wellUpdates.upazila || well.upazila;
            const union = wellUpdates.union || well.union;
            const mouza = wellUpdates.mouza || well.mouza;

            if (district && division && upazila && union && mouza) {
                mouzaGeolocation = await GeodataService.getLatLonFromRegion({ division, district, upazila, union, mouza }, true);
            }
        }

        // Merge current well with incoming updates (including mouzaGeolocation if just resolved)
        // so the prediction sees the complete data for this step, not the pre-update snapshot.
        const wellForPrediction = {
            ...well,
            ...wellUpdates,
            mouzaGeolocation: well.mouzaGeolocation ?? mouzaGeolocation,
        } as Well;

        const canEstimate =
            !!wellForPrediction.division &&
            !!wellForPrediction.district &&
            !!wellForPrediction.upazila &&
            !!wellForPrediction.union &&
            !!wellForPrediction.mouza &&
            wellForPrediction.depth !== undefined &&
            !!wellForPrediction.staining &&
            wellForPrediction.flooding !== undefined;

        let modelOutput;
        if (canEstimate) {
            try {
                modelOutput = await produceEstimate(wellForPrediction);
            } catch (error) {
                console.error(error);
            }
        }

        if (modelOutput !== undefined) {
            wellUpdates.modelOutput = modelOutput;
            wellUpdates.riskAssesment = modelEstimateToRiskAssesment(modelOutput) as any;
            wellUpdates.model = 'model6';
        }

        const updatedWell: any = {
            ...well,
            ...wellUpdates,
            mouzaGeolocation: well.mouzaGeolocation || mouzaGeolocation,
        };

        updatedWell.geolocated = Array.isArray(updatedWell.geolocation) && updatedWell.geolocation.length === 2 && typeof updatedWell.geolocation[0] === 'number' && typeof updatedWell.geolocation[1] === 'number';
        updatedWell.hasImages = Array.isArray(updatedWell.imagePaths) && updatedWell.imagePaths.length > 0;
        updatedWell.complete = (updatedWell.wellInUse !== undefined && !!updatedWell.division && !!updatedWell.district && !!updatedWell.upazila && !!updatedWell.union && !!updatedWell.mouza && typeof updatedWell.depth === 'number' && typeof updatedWell.flooding === 'boolean' && !!updatedWell.staining);

        const validatedWell = WellSchema.parse(updatedWell);
        await WellRepo.update(validatedWell);

        await ActionItemService.createActionItem(auth, {
            createdAt: new Date(),
            message: JSON.stringify(wellUpdates, null, 2),
            resourceId: validatedWell.id,
            type: 'data-event',
            userId: auth.user.type === 'guest' ? 'guest' : auth.user.id,
        });

        return validatedWell;
    },

    async getAllWells(): Promise<Well[]> {
        return await WellRepo.findAll();
    },

    async getFilteredWells(filters: WellFilters): Promise<WellFilterResult> {
        return await WellRepo.findByFilters(filters);
    },

    async getNearbyWells(lat: number, lng: number, radiusM: number): Promise<Well[]> {
        return await WellRepo.findNearby(lat, lng, radiusM);
    },

    async getImageUploadUrl(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        wellId: string,
        contentType: string,
    ): Promise<{ signedUrl: string; path: string }> {
        const well = await WellRepo.findById(wellId);
        if (!well) throw new KnownError({ message: 'Well not found', code: 404, name: 'WellNotFoundError' });

        if (well.userId !== 'guest') {
            if (auth.user.type !== 'guest' && well.userId !== (auth.user as User).id) {
                if (auth.user.type !== 'admin') throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
            }
        }

        const ext = contentType === 'image/png' ? '.png' : contentType === 'image/webp' ? '.webp' : '.jpg';
        const destination = `wells/${wellId}/${uuid4()}${ext}`;
        const signedUrl = await getSignedUrl('write', destination, contentType);

        return { signedUrl, path: destination };
    },

    async confirmImageUpload(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        wellId: string,
        imagePath: string,
    ): Promise<Well> {
        const well = await WellRepo.findById(wellId);
        if (!well) throw new KnownError({ message: 'Well not found', code: 404, name: 'WellNotFoundError' });

        if (well.userId !== 'guest') {
            if (auth.user.type !== 'guest' && well.userId !== (auth.user as User).id) {
                if (auth.user.type !== 'admin') throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
            }
        }

        const newImagePaths = Array.isArray(well.imagePaths) ? [...well.imagePaths, imagePath] : [imagePath];
        const updatedWell = WellSchema.parse({
            ...well,
            imagePaths: newImagePaths,
            hasImages: newImagePaths.length > 0,
        });

        await WellRepo.update(updatedWell);

        await ActionItemService.createActionItem(auth, {
            createdAt: new Date(),
            message: 'Well image added',
            resourceId: wellId,
            type: 'data-event',
            userId: auth.user.type === 'guest' ? 'guest' : auth.user.id,
        });

        return updatedWell;
    },

    async getWellImageSignedUrls(wellId: string) {
        const well = await WellRepo.findById(wellId);
        if (!well) throw new KnownError({ message: 'Well not found', code: 404, name: 'WellNotFoundError' });

        const imagePaths = Array.isArray(well.imagePaths) ? well.imagePaths : [];
        return await Promise.all(imagePaths.map((path: string) => getSignedUrl('read', path)));
    },

    async deleteWellImage(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        wellId: string,
        imagePath: string,
    ) {
        const well = await WellRepo.findById(wellId);
        if (!well) throw new KnownError({ message: 'Well not found', code: 404, name: 'WellNotFoundError' });

        if (well.userId !== 'guest') {
            if (auth.user.type !== 'guest' && well.userId !== (auth.user as User).id) {
                if (auth.user.type !== 'admin') throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
            }
        }

        const imagePaths = Array.isArray(well.imagePaths) ? well.imagePaths : [];
        if (!imagePaths.includes(imagePath)) throw new KnownError({ message: 'Image not associated with this well', code: 400, name: 'ImageNotLinkedError' });

        await deleteFileFromBucket(imagePath);

        const remainingImagePaths = imagePaths.filter((p: string) => p !== imagePath);
        await WellRepo.update({ ...well, imagePaths: remainingImagePaths, hasImages: remainingImagePaths.length > 0 });

        await ActionItemService.createActionItem(auth, {
            type: 'data-event',
            message: 'Well image deleted',
            createdAt: new Date(),
            userId: auth.user.type === 'guest' ? 'guest' : auth.user.id,
            resourceId: wellId,
        });

        return { message: `Image deleted: ${imagePath}` };
    },

    async claimGuestWells(userId: string, guestWellIds: string[]) {
        const updatedWells: Well[] = [];

        for (const id of guestWellIds) {
            const well = await WellRepo.findById(id);
            if (!well || well.userId !== 'guest') continue;

            const updated = { ...well, userId };
            await WellRepo.update(updated);
            updatedWells.push(updated);
        }

        return updatedWells;
    },

    async queryWells(filters: Record<string, any>): Promise<Well[]> {
        const queries: QueryTuple[] = [];

        for (const [key, value] of Object.entries(filters)) {
            if (Array.isArray(value)) throw new Error(`Multiple filters for '${key}' are not supported.`);

            if (key.endsWith('_gte')) queries.push([key.replace('_gte', ''), '>=', Number(value)]);
            else if (key.endsWith('_lte')) queries.push([key.replace('_lte', ''), '<=', Number(value)]);
            else if (key.endsWith('_exists')) { if (value === 'true') queries.push([key.replace('_exists', ''), '==', true]); }
            else {
                const parsedValue = value === 'true' ? true : value === 'false' ? false : value;
                queries.push([key, '==', parsedValue]);
            }
        }

        return await WellRepo.getByQuery(queries);
    },

    async generatePrediction(
        auth: { user: User | { type: 'guest' }; token: AbstractToken | undefined },
        wellId: string,
    ): Promise<Well> {
        const well = await WellRepo.findById(wellId);
        if (!well) throw new KnownError({ message: 'Well not found', code: 404, name: 'WellNotFoundError' });

        if (well.userId !== 'guest') {
            if (auth.user.type !== 'guest' && well.userId !== (auth.user as User).id) {
                if (auth.user.type !== 'admin') throw new KnownError({ message: 'Unauthorized', code: 403, name: 'UnauthorizedError' });
            }
        }

        const modelEstimate = await produceEstimate(well);
        const predictedWell = WellSchema.parse({ ...well, modelOutput: modelEstimate, riskAssesment: modelEstimateToRiskAssesment(modelEstimate), model: 'model6' });

        await WellRepo.update(predictedWell);
        return predictedWell;
    },
};
