export default {
    apiKey: process.env.API_KEY,
    baseUrl: process.env.BASE_URL || 'http://localhost:3000',
    emailFrom: process.env.EMAIL_FROM,
    emailHost: process.env.EMAIL_HOST,
    emailPassword: process.env.EMAIL_PASSWORD,
    emailPort: process.env.EMAIL_PORT,
    emailUser: process.env.EMAIL_USER,
};
