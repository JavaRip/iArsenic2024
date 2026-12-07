import { Storage } from '@google-cloud/storage';

declare global {
    // eslint-disable-next-line no-var
    var _gcsClient: Storage | undefined;
}

if (!global._gcsClient) {
    const credentialsJson = process.env.GOOGLE_APPLICATION_CREDENTIALS_JSON;
    const credentials = credentialsJson ? JSON.parse(credentialsJson) : undefined;
    global._gcsClient = new Storage({ credentials });
}

export default global._gcsClient!;
