import { DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import s3, { BUCKET, envKey } from './s3';

export async function deleteFileFromBucket(path: string): Promise<void> {
    const key = envKey(path);

    try {
        await s3.send(new HeadObjectCommand({ Bucket: BUCKET, Key: key }));
    } catch {
        throw new Error(`File not found: ${key}`);
    }

    await s3.send(new DeleteObjectCommand({ Bucket: BUCKET, Key: key }));
}
