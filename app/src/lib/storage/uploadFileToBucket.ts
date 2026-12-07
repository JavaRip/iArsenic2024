import { PutObjectCommand } from '@aws-sdk/client-s3';
import s3, { BUCKET, envKey } from './s3';

export default async function uploadFileToBucket(
    file: Buffer,
    destination: string,
    mimetype: string,
): Promise<string> {
    const key = envKey(destination);

    await s3.send(new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: file,
        ContentType: mimetype,
    }));

    return `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}
