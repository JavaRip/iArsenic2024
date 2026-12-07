import { GetObjectCommand } from '@aws-sdk/client-s3';
import s3, { BUCKET } from '../../storage/s3';
import { Model6Data } from '../../types';
import { ModelMessageCode, Well } from '@/models';

async function fetchModelData(filename: string): Promise<Model6Data> {
    const response = await s3.send(new GetObjectCommand({ Bucket: BUCKET, Key: filename }));
    const body = await response.Body!.transformToString();
    return JSON.parse(body);
}

export default async function produceEstimate(completeWell: Well): Promise<ModelMessageCode> {
    const { division: div, district: dis, upazila: upa, union: uni, mouza: mou } = completeWell;

    if (!div || !dis || !upa || !uni || !mou) throw new Error('Region not complete in well data');

    const modelData = await fetchModelData(`models/model6/${div}-${dis}-${upa}-${uni}-${mou}.json`);

    const { depth, staining, utensilStaining, flooding } = completeWell;

    if (depth === undefined && depth !== 0) throw new Error('depth not found in well data');
    if (!staining) throw new Error('staining not found in well data');
    if (staining === 'not sure' && utensilStaining === undefined) throw new Error('staining not sure and utensil staining unspecified');
    if (flooding === undefined) throw new Error('flooding not found in well data');

    const regionStrataKey = (() => {
        if ((depth as number) < 15.3) return 's15';
        else if ((depth as number) < 45) return 's45';
        else if ((depth as number) < 65) return 's65';
        else if ((depth as number) < 90) return 's90';
        else if ((depth as number) < 150) return 's150';
        else return 'sD';
    })();

    if (regionStrataKey === 's15' && 'm2' in modelData && modelData.s15) {
        if (staining === 'black' && modelData.s15.m2 !== undefined) return modelData.s15.m2;
        else if (flooding && modelData.s15.m9 !== undefined) return modelData.s15.m9;
        else if (modelData.s15.m7 !== undefined) return modelData.s15.m7;
        else throw new Error('model keys required for flooding model missing');
    } else {
        if (staining === 'black' || utensilStaining === 'black') return 1;
        else if (staining === 'red' || utensilStaining === 'red') {
            const strataData = modelData[regionStrataKey as keyof Model6Data];
            if (strataData && strataData.m !== undefined) return strataData.m;
            else throw new Error('model key required for red staining missing');
        } else return 0;
    }
}
