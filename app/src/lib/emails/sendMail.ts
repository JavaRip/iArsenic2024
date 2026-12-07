import config from '../config';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { KnownError } from '../errors';

const MailConfigSchema = z.object({
    from: z.string(),
    host: z.string(),
    port: z.number(),
    auth: z.object({
        user: z.string(),
        pass: z.string(),
    }),
});

export default async function sendMail(
    to: string,
    subject: string,
    body: string,
    bcc?: string[]
) {
    const mailConfig = MailConfigSchema.parse({
        from: config.emailFrom,
        host: config.emailHost,
        port: Number(config.emailPort),
        auth: {
            user: config.emailUser,
            pass: config.emailPassword,
        },
    });

    const transporter = nodemailer.createTransport(mailConfig);

    try {
        await transporter.sendMail({
            from: config.emailFrom,
            to,
            subject,
            html: body,
            bcc: bcc ? bcc.join(',') : undefined,
        });
        console.log('Email Sent Successfully');
    } catch (error) {
        console.error(error);
        throw new KnownError({
            message: `Failed to send email to ${to}`,
            code: 500,
            name: 'EmailFailedToSend',
        });
    }
}
