import { NextRequest, NextResponse } from 'next/server';
import { KnownError } from './errors';
import { UnauthorizedError } from './auth';

export function withErrorHandler(
    handler: (req: NextRequest, ctx: any) => Promise<NextResponse>
) {
    return async (req: NextRequest, ctx: any): Promise<NextResponse> => {
        try {
            return await handler(req, ctx);
        } catch (error) {
            if (error instanceof UnauthorizedError) {
                return NextResponse.json(
                    { error: true, result: 'Unauthorized' },
                    { status: 401 }
                );
            }

            if (error instanceof KnownError) {
                return NextResponse.json(
                    { error: true, knownError: true, name: error.name, message: error.message },
                    { status: error.code }
                );
            }

            console.error('Unhandled error:', error);
            return NextResponse.json(
                { error: true, knownError: false, message: 'internal server error' },
                { status: 500 }
            );
        }
    };
}
