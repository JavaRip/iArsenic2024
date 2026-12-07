type Language = 'english' | 'bengali';

// Exact or prefix matches of known server error messages → Bengali translation.
// Order matters — more specific entries should come first.
const translations: Array<{ match: string; bengali: string }> = [
    { match: 'Email and password do not match',         bengali: 'ইমেইল এবং পাসওয়ার্ড মেলে না' },
    { match: 'No password configured. Please login with Google', bengali: 'পাসওয়ার্ড সেট করা নেই। অনুগ্রহ করে Google দিয়ে লগইন করুন' },
    { match: 'User already exists with email',          bengali: 'এই ইমেইলে একটি অ্যাকাউন্ট ইতিমধ্যে আছে' },
    { match: 'User email',                              bengali: 'এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি' },
    { match: 'User associated with this verify token does not exist', bengali: 'এই টোকেনের সাথে কোনো ব্যবহারকারী পাওয়া যায়নি' },
    { match: 'User associated with this reset token does not exist',  bengali: 'এই টোকেনের সাথে কোনো ব্যবহারকারী পাওয়া যায়নি' },
    { match: 'Verify email token not found',            bengali: 'যাচাইকরণ টোকেন পাওয়া যায়নি' },
    { match: 'Verify email token has expired',          bengali: 'যাচাইকরণ টোকেনের মেয়াদ শেষ হয়ে গেছে' },
    { match: 'Password reset token not found',          bengali: 'পাসওয়ার্ড রিসেট টোকেন পাওয়া যায়নি' },
    { match: 'Password reset token has expired',        bengali: 'পাসওয়ার্ড রিসেট টোকেনের মেয়াদ শেষ হয়ে গেছে' },
    { match: 'Refresh token expired',                   bengali: 'সেশনের মেয়াদ শেষ হয়ে গেছে' },
    { match: 'Google token did not contain an email',   bengali: 'Google টোকেনে ইমেইল পাওয়া যায়নি' },
    { match: 'Login failed',                            bengali: 'লগইন ব্যর্থ হয়েছে' },
    { match: 'Register failed',                         bengali: 'নিবন্ধন ব্যর্থ হয়েছে' },
    { match: 'Failed to send reset link',               bengali: 'রিসেট লিংক পাঠাতে ব্যর্থ হয়েছে' },
    { match: 'Unauthorized',                            bengali: 'অননুমোদিত' },
    { match: 'User not found',                          bengali: 'ব্যবহারকারী পাওয়া যায়নি' },
    { match: 'internal server error',                   bengali: 'সার্ভার ত্রুটি হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন' },
];

export function translateError(message: string, language: Language): string {
    if (language === 'english') return message;

    const lower = message.toLowerCase();
    for (const { match, bengali } of translations) {
        if (lower.includes(match.toLowerCase())) return bengali;
    }

    return message;
}
