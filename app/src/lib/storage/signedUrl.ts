import { GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import s3, { BUCKET, envKey } from './s3';

export default async function getPresignedUrl(
    action: 'read' | 'write',
    key: string,
    contentType?: string,
    expiresInSeconds = 15 * 60,
): Promise<string> {
    const prefixedKey = envKey(key);

    const command = action === 'read'
        ? new GetObjectCommand({ Bucket: BUCKET, Key: prefixedKey })
        : new PutObjectCommand({ Bucket: BUCKET, Key: prefixedKey, ContentType: contentType });

    return getSignedUrl(s3, command, { expiresIn: expiresInSeconds });
}
