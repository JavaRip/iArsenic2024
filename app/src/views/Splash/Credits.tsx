'use client';

import { Box, Stack } from '@mui/material';
import TranslatableText from '@/components/TranslatableText';
import { ReactNode } from 'react';

interface TranslatableTextContent {
    english: ReactNode;
    bengali: ReactNode;
}

interface CreditCardProps {
    imageSrc?: string;
    name: TranslatableTextContent;
    role: TranslatableTextContent;
}

type OrgCreditCardProps = {
    name: string;
    imageSrc?: string;
    href?: string;
};

function OrgCreditCard({ name, imageSrc, href }: OrgCreditCardProps): JSX.Element {
    const card = (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'white',
                borderRadius: '12px',
                p: '1.5rem',
                width: '270px',
                height: '150px',
                flexShrink: 0,
                transition: 'opacity 0.15s ease',
                ...(href && { '&:hover': { opacity: 0.85 } }),
            }}
            m={1.5}
        >
            {imageSrc && (
                <img
                    src={imageSrc}
                    alt={name}
                    style={{ width: 'auto', maxWidth: '100%', maxHeight: '100px', height: 'auto', display: 'block' }}
                />
            )}
        </Box>
    );

    if (href) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'none' }}>
                {card}
            </a>
        );
    }

    return card;
}

function CreditCard({ imageSrc, name, role }: CreditCardProps): JSX.Element {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                p: '2rem 1.75rem',
                bgcolor: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '14px',
                width: '270px',
                textAlign: 'center',
                flexShrink: 0,
            }}
            m={1.5}
        >
            <Box
                sx={{
                    width: 120,
                    height: 120,
                    borderRadius: '50%',
                    overflow: 'hidden',
                    mb: 2.5,
                    bgcolor: 'rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                }}
            >
                {imageSrc ? (
                    <img
                        src={imageSrc}
                        alt={typeof name.english === 'string' ? name.english : ''}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                    />
                ) : (
                    <Box sx={{ fontSize: '3.5rem', lineHeight: 1 }}>🧑‍💻</Box>
                )}
            </Box>

            <TranslatableText
                variant="h6"
                english={name.english}
                bengali={name.bengali}
                sx={{ fontWeight: 700, color: 'white', mb: 0.75 }}
            />

            <TranslatableText
                variant="body2"
                english={role.english}
                bengali={role.bengali}
                sx={{ color: 'rgba(255,255,255,0.52)', lineHeight: 1.5 }}
            />
        </Box>
    );
}

export default function Credits(): JSX.Element {
    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                py: { xs: 10, md: 14 },
                textAlign: 'center',
                color: 'white',
                overflow: 'hidden',
                rowGap: '4rem',
                position: 'relative',
                bgcolor: '#071610',
                borderTop: '1px solid rgba(255,255,255,0.06)',
            }}
            px={{ xs: 2, sm: 3, md: 6 }}
        >
            <TranslatableText
                variant='h3'
                english='The Team'
                bengali='টিম সদস্যবৃন্দ'
            />
            <Stack
                direction='row'
                alignItems='stretch'
                justifyContent='center'
                flexWrap='wrap'
            >
                <CreditCard
                    imageSrc='/contributors/Mo_Hoque.jpg'
                    name={{ english: 'Dr Mo Hoque', bengali: 'ড. মো হক' }}
                    role={{ english: 'Principal Investigator, University of Portsmouth', bengali: 'প্রধান গবেষক ও প্রকল্প পরিচালক, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    imageSrc='/contributors/kane.png'
                    name={{ english: 'Kane Swartz', bengali: 'কেন সোয়ার্টজ' }}
                    role={{ english: 'Technical Lead, University of Portsmouth', bengali: 'প্রযুক্তি প্রধান, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
            </Stack>

            <TranslatableText
                variant='h3'
                english='Academic Collaborators'
                bengali='একাডেমিক সহযোগীরা'
            />
            <Stack direction='row' alignItems='stretch' justifyContent='center' flexWrap='wrap'>
                <CreditCard
                    imageSrc='/contributors/jacek.jpg'
                    name={{ english: 'Dr Jacek Kopecký', bengali: 'ড. যাসেক কোপেকি' }}
                    role={{ english: 'School of Computing, University of Portsmouth', bengali: 'স্কুল অফ কম্পিউটিং, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    imageSrc='/contributors/Jim_Smith.jpg'
                    name={{ english: 'Prof Jim Smith', bengali: 'প্রফেসর জিম স্মিথ' }}
                    role={{ english: 'School of Earth & Environmental Sciences, University of Portsmouth', bengali: 'ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    imageSrc='/contributors/Shubhankar_Dam.jpg'
                    name={{ english: 'Prof Shubhankar Dam', bengali: 'প্রফেসর শুভঙ্কর দাম' }}
                    role={{ english: 'School of Law, University of Portsmouth', bengali: "স্কুল অফ ল' (আইন), ইউনিভার্সিটি অফ পোর্টসমাউথ" }}
                />
                <CreditCard
                    imageSrc='/contributors/Adrian_Butler.jpg'
                    name={{ english: 'Prof Adrian Butler', bengali: 'প্রফেসর আদ্রিয়ান বাটলার' }}
                    role={{ english: 'Civil and Environmental Engineering, Imperial College London', bengali: 'সিভিল ও এনভায়রনমেন্টাল ইঞ্জিনিয়ারিং বিভাগ, ইম্পেরিয়াল কলেজ লন্ডন' }}
                />
                <CreditCard
                    imageSrc='/contributors/Kazi_Matin_Ahmed.jpg'
                    name={{ english: 'Prof Kazi Ahmed', bengali: 'প্রফেসর কাজী মতিন আহমেদ' }}
                    role={{ english: 'Department of Geology, University of Dhaka', bengali: 'ভূতত্ত্ব বিভাগ, ঢাকা বিশ্ববিদ্যালয়' }}
                />
                <CreditCard
                    imageSrc='/contributors/Ashraf_Dewan.png'
                    name={{ english: 'Dr Ashraf Dewan', bengali: 'ড. আশরাফ দেওয়ান' }}
                    role={{ english: 'School of Earth and Planetary Sciences, Curtin University', bengali: 'স্কুল অফ আর্থ অ্যান্ড প্লানেটারি সায়েন্সেস, কার্টিন ইউনিভার্সিটি' }}
                />
            </Stack>

            <TranslatableText
                variant='h3'
                english='Former Contributors'
                bengali='সাবেক অবদানকারী'
            />
            <Stack direction='row' alignItems='stretch' justifyContent='center' flexWrap='wrap'>
                <CreditCard
                    imageSrc='/contributors/Atikul_Islam.jpg'
                    name={{ english: 'Atikul Islam', bengali: 'আতিকুল ইসলাম' }}
                    role={{ english: 'Researcher, University of Dhaka & University of Portsmouth', bengali: 'গবেষক, ঢাকা বিশ্ববিদ্যালয় ও ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    imageSrc='/contributors/Fuad_Jamali.jpg'
                    name={{ english: 'Fuad Jamali', bengali: 'ফুয়াদ জামালি' }}
                    role={{ english: 'Researcher, University of Portsmouth', bengali: 'গবেষক, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    imageSrc='/contributors/Simon_Parker.jpg'
                    name={{ english: 'Dr Simon Parker', bengali: 'ড. সাইমন পার্কার' }}
                    role={{ english: 'Researcher, Imperial College London', bengali: 'গবেষক, ইম্পেরিয়াল কলেজ লন্ডন' }}
                />
                <CreditCard
                    imageSrc='/contributors/dillon.webp'
                    name={{ english: "Dillon O'Shea", bengali: "ডিলন ও'শি" }}
                    role={{ english: 'Researcher, University of Portsmouth', bengali: 'গবেষক, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    imageSrc='/contributors/lewis.webp'
                    name={{ english: 'Lewis Newton', bengali: 'লুইস নিউটন' }}
                    role={{ english: 'Researcher, University of Portsmouth', bengali: 'গবেষক, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    imageSrc='/contributors/nylah.jpg'
                    name={{ english: 'Nylah Daniella Klasson', bengali: 'নায়লা ড্যানিয়েলা ক্ল্যাসন' }}
                    role={{ english: 'Researcher, University of Portsmouth', bengali: 'গবেষক, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    imageSrc='/contributors/ben.jpg'
                    name={{ english: 'Benjamin Kyd', bengali: 'বেনজামিন কিড' }}
                    role={{ english: 'Researcher, University of Portsmouth', bengali: 'গবেষক, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
                <CreditCard
                    name={{ english: 'Fiona Plant', bengali: 'ফিওনা প্ল্যান্ট' }}
                    role={{ english: 'Researcher, University of Portsmouth', bengali: 'গবেষক, ইউনিভার্সিটি অফ পোর্টসমাউথ' }}
                />
            </Stack>

            <TranslatableText
                variant='h3'
                english='In Partnership With'
                bengali='সহযোগিতার অংশীদার'
            />
            <Stack direction='row' alignItems='center' justifyContent='center' flexWrap='wrap'>
                {[
                    { name: 'University of Portsmouth', imageSrc: '/contributors/university_of_portsmouth.png', href: 'https://www.port.ac.uk/' },
                    { name: 'Imperial College London', imageSrc: '/contributors/imperial_college_london.png', href: 'https://www.imperial.ac.uk/' },
                    { name: 'University of Dhaka', imageSrc: '/contributors/university_of_dhaka.png', href: 'https://www.du.ac.bd/' },
                    { name: 'Department of Public Health Engineering', imageSrc: '/contributors/dphe.png', href: 'https://dphe.gov.bd/' },
                    { name: 'Curtin University', imageSrc: '/contributors/curtin_university.png', href: 'https://www.curtin.edu.au/' },
                    { name: 'Accio Research', imageSrc: '/contributors/accio-research.png', href: 'https://accioresearch.com/' },
                ].map(org => (
                    <OrgCreditCard key={org.name} name={org.name} imageSrc={org.imageSrc} href={org.href} />
                ))}
            </Stack>
        </Box>
    );
}
