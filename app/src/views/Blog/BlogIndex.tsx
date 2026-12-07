'use client';

import TranslatableText from "@/components/TranslatableText";
import { BlogList } from "./BlogList";
import { BlogListItem } from "./BlogListItem";
import { useUsers } from "@/hooks/useUsers/useUsers";

const RECAP_AUTHOR_EMAIL = 'kaneswartz@googlemail.com';

export default function BlogIndex(): JSX.Element {
    const { getUserByEmail } = useUsers();
    const { data: recapAuthor } = getUserByEmail(RECAP_AUTHOR_EMAIL);
    const recapCoverSrc = '/blog/launch-anniversary/blog-cover.png';
    const recapAuthorName = recapAuthor?.name ?? 'Kane Swartz';
    const recapAuthorAvatarSrc = recapAuthor?.avatarUrl ?? '';

    return (
        <>
            <TranslatableText
                english='The iArsenic Blog'
                bengali='আইআর্সেনিক ব্লগ'
                mb='1rem'
                variant='h4'
                textAlign='center'
            />

            <BlogList>
                <BlogListItem
                    title='One Year of iArsenic: Building a Grassroots Movement for Safe Water'
                    summary='One year since launch, we reflect on 1,551 data points collected, 329 geolocated wells, 15 registered accounts, and our first well with images—and look ahead to identifying and fixing dangerous wells across Bangladesh.'
                    coverImage={{
                        src: recapCoverSrc,
                        alt: 'One Year of iArsenic',
                    }}
                    date={new Date('2026/07/01')}
                    path='recap'
                    authorImage={{
                        src: recapAuthorAvatarSrc,
                        alt: recapAuthorName,
                    }}
                    authorName={recapAuthorName}
                />
                <BlogListItem
                    title='Empowering Safe Water Access: iArsenic App & ARRP DataViewer Officially Launches in Dhaka'
                    summary='On 1st July 2025, a milestone event was held at the Department of Public Health and Engineering (DPHE) Auditorium in Dhaka to mark the official launch of the iArsenic App and the ARRP DataViewer Dashboard.'
                    coverImage={{
                        src: '/blog/launch-event/cover.jpeg',
                        alt: 'Launch Event',
                    }}
                    date={new Date('2025/08/26')}
                    path='launch-event-blog'
                    authorImage={{
                        src: '/contributors/Mo_Hoque.jpg',
                        alt: 'Dr Mo Hoque',
                    }}
                    authorName='Dr Mohammad Hoque'
                />
            </BlogList>
        </>
    );
}
