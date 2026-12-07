'use client';

import { Stack } from "@mui/material";
import Link from "next/link";
import PageCard from "@/components/PageCard";
import TranslatableText from "@/components/TranslatableText";
import { Well } from "@/models";
import { RegionTranslations } from "@/types";

export default function WellSummaryCard(
    {
        userEmail,
        well,
        rt,
        units,
    }: {
        userEmail: string | 'guest',
        well: Well,
        rt: RegionTranslations,
        units: 'feet' | 'meters'
    }
): JSX.Element {
    // Guest uploads have no profile to link to
    const uploader = userEmail === 'guest' || !well.userId
        ? userEmail
        : <Link href={`/user/${well.userId}`}>{userEmail}</Link>;

    return (
        <PageCard>
            <TranslatableText
                variant="h4"
                english="Well Summary"
                bengali="নলকূপের সারসংক্ষেপ"
            />

            <Stack width='100%'>
                <TranslatableText
                    variant="body1"
                    english="Metadata"
                    bengali="মেটাডেটা"
                    fontWeight='bold'
                />

                <TranslatableText
                    variant="body1"
                    english={
                        <>
                            <strong>Uploaded By</strong> {uploader}
                        </>
                    }
                    bengali={
                        <>
                            <strong>আপলোড করেছেন</strong> {uploader}
                        </>
                    }
                />

                <TranslatableText
                    variant="body1"
                    english={
                        <>
                            <strong>Uploaded At</strong>{" "}
                            {well.createdAt.toLocaleString(
                                "en-GB",
                                {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                }
                            )}{" "}
                            (UK)
                        </>
                    }
                    bengali={
                        <>
                            <strong>আপলোডের সময়</strong>{" "}
                            {well.createdAt.toLocaleString(
                                "bn-BD",
                                {
                                    dateStyle: "medium",
                                    timeStyle: "short",
                                }
                            )}{" "}
                            (যুক্তরাজ্য)
                        </>
                    }
                />

                <TranslatableText
                    variant="body1"
                    english={
                        <>
                            <strong>Geolocation</strong> {
                                (() => {
                                    if (well.geolocation || well.mouzaGeolocation) {
                                        return (
                                            well.geolocation ?
                                                `
                                                    lat ${well.geolocation[0]},
                                                    lon ${well.geolocation[1]}
                                                ` :
                                                'Mouza'
                                        )
                                    } else return (
                                        'Incomplete Data'
                                    )
                                })()
                            }
                        </>
                    }
                    bengali={
                        <>
                            <strong>ভৌগোলিক অবস্থান</strong>{" "}
                            {
                                (() => {
                                    if (well.geolocation || well.mouzaGeolocation) {
                                        return (
                                            well.geolocation
                                                ? `
                                                    অক্ষাংশ ${well.geolocation[0].toLocaleString('bn-BD')},
                                                    দ্রাঘিমাংশ ${well.geolocation[1].toLocaleString('bn-BD')}
                                                `
                                                : "মৌজা"
                                        )
                                    } else return (
                                        "তথ্য অসম্পূর্ণ"
                                    )
                                })()
                            }
                        </>
                    }
                />
            </Stack>

            <Stack width='100%'>
                <TranslatableText
                    variant="body1"
                    english="Region"
                    bengali="অঞ্চল"
                    fontWeight='bold'
                />

                {well.division ? (
                    <>
                        {([
                            { labelEn: 'Division', labelBn: rt.Divisions.division, valueEn: well.division, valueBn: rt.Divisions[well.division.toLowerCase()] },
                            { labelEn: 'District', labelBn: rt.Districts.district, valueEn: well.district, valueBn: rt.Districts[well.district!.toLowerCase()] },
                            { labelEn: 'Upazila', labelBn: rt.Upazilas.upazila, valueEn: well.upazila, valueBn: rt.Upazilas[well.upazila!.toLowerCase()] },
                            { labelEn: 'Union', labelBn: rt.Unions.union, valueEn: well.union, valueBn: rt.Unions[well.union!.toLowerCase()] },
                            { labelEn: 'Mouza', labelBn: rt.Mouzas.mouza, valueEn: well.mouza, valueBn: rt.Mouzas[well.mouza!.toLowerCase()] },
                        ] as const).map(({ labelEn, labelBn, valueEn, valueBn }) => (
                            <TranslatableText
                                key={labelEn}
                                variant="body1"
                                english={<><strong>{labelEn}</strong>{' '}{valueEn ?? '—'}</>}
                                bengali={<><strong>{labelBn}</strong>{' '}{valueBn ?? '—'}</>}
                            />
                        ))}
                    </>
                ) : (
                    <TranslatableText
                        variant="body1"
                        english='Incomplete Data'
                        bengali='তথ্য অসম্পূর্ণ'
                    />
                )}
            </Stack>

            <Stack width='100%'>
                <TranslatableText
                    variant="body1"
                    english="Staining"
                    bengali="পাকা মেঝের দাগের ধরন"
                    fontWeight='bold'
                />

                {well.staining ? (
                    <>
                        <TranslatableText
                            variant="body1"
                            english={
                                <>
                                    <strong>Well Staining</strong>{' '}
                                    {
                                        (() => {
                                            if (well.staining === 'red') return 'Red'
                                            if (well.staining === 'black') return 'Black'
                                            if (well.staining === 'not sure') return 'Mixed or Unsure'
                                        })()
                                    }
                                </>
                            }
                            bengali={
                                <>
                                    <strong>নলকূপের দাগ</strong>{' '}
                                    {
                                        (() => {
                                            if (well.staining === 'red') {
                                                return 'লালচে দাগ'
                                            }
                                            if (well.staining === 'black') {
                                                return 'কালচে দাগ'
                                            }
                                            if (well.staining === 'not sure') {
                                                return 'মিশ্র বা নিশ্চিত নন'
                                            }
                                        })()
                                    }
                                </>
                            }
                        />
                        {well.utensilStaining && (
                            <TranslatableText
                                variant="body1"
                                english={
                                    <>
                                        <strong>Utensil Staining</strong>{' '}
                                        {
                                            (() => {
                                                if (well.utensilStaining === 'red') return 'Red'
                                                if (well.utensilStaining === 'black') return 'Black'
                                            })()
                                        }
                                    </>
                                }
                                bengali={
                                    <>
                                        <strong>জল সরঞ্জামের দাগ</strong>{' '}
                                        {
                                            (() => {
                                                if (well.utensilStaining === 'red') {
                                                    return 'লালচে দাগ পড়ে'
                                                }
                                                if (well.utensilStaining === 'black') {
                                                    return 'দাগ নেই বা হালকা কালচে দাগ পড়ে'
                                                }
                                            })()
                                        }
                                    </>
                                }
                            />
                        )}
                    </>
                ) : (
                    <TranslatableText
                        variant="body1"
                        english='Incomplete Data'
                        bengali='তথ্য অসম্পূর্ণ'
                    />
                )}
            </Stack>

            <Stack width='100%'>
                <TranslatableText
                    variant="body1"
                    english="Depth"
                    bengali="গভীরতা"
                    fontWeight='bold'
                />

                {well.depth ? (
                    <TranslatableText
                        variant="body1"
                        english={
                            <>
                                <strong>Depth</strong>{' '}
                                {
                                    units === 'meters' ?
                                        `${well.depth} meters` :
                                        `${(well.depth * 3.28084).toFixed(2)} feet`
                                }
                            </>
                        }
                        bengali={
                            <>
                                <strong>গভীরতা</strong>{" "}
                                {units === "meters"
                                    ? `${well.depth} মিটার`
                                    : `${
                                        Number(
                                            (well.depth * 3.28084).toFixed(2)
                                        ).toLocaleString('bn-BD')
                                    } ফুট`}
                            </>
                        }
                    />
                ): (
                    <TranslatableText
                        variant="body1"
                        english='Incomplete Data'
                        bengali='তথ্য অসম্পূর্ণ'
                    />
                )}
            </Stack>

            <Stack width='100%'>
                <TranslatableText
                    variant="body1"
                    english="Drinking Source"
                    bengali="নলকূপ ব্যবহার"
                    fontWeight='bold'
                />
                {typeof well.wellInUse === 'boolean' ? (
                    <TranslatableText
                        variant="body1"
                        english={
                            <>
                                <strong>Well in Use</strong>{' '}
                                {well.wellInUse ? 'Yes' : 'No'}
                            </>
                        }
                        bengali={
                            <>
                                <strong>নলকূপ ব্যবহৃত হচ্ছে কি না</strong>{" "}
                                {well.wellInUse ? "হ্যাঁ" : "না"}
                            </>
                        }
                    />
                ) : (
                    <TranslatableText
                        variant="body1"
                        english='Incomplete Data'
                        bengali='তথ্য অসম্পূর্ণ'
                    />
                )}
            </Stack>
        </PageCard>
    )
}
