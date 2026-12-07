import { S3Client } from '@aws-sdk/client-s3';

declare global {
    // eslint-disable-next-line no-var
    var _s3Client: S3Client | undefined;
}

if (!global._s3Client) {
    global._s3Client = new S3Client({ region: process.env.AWS_REGION! });
}

export const BUCKET = 'iarsenic-bucket';

// Prefix user/well file keys with the deployment environment.
// Model files are shared across deployments and should NOT use this.
export function envKey(key: string): string {
    const env = process.env.ENV ?? 'staging';
    return `${env}/${key}`;
}

export default global._s3Client!;
