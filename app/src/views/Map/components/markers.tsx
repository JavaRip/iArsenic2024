'use client';

import { Circle, Marker, Popup } from 'react-leaflet';
import L, { LatLngExpression } from 'leaflet';
import { RegionTranslations } from '@/types';
import { Typography } from '@mui/material';
import getMapPin from '@/utils/getMapPin';
import TranslatableText from '@/components/TranslatableText';
import Link from 'next/link';
import { predictionToRiskFactor } from '@/utils/predictionToRiskFactor';
import { Well } from '@/models';
import { useUnits } from '@/hooks/useUnits';
import { useAuth } from '@/hooks/useAuth/useAuth';

type props = {
    wells: Well[],
    regionTranslations: RegionTranslations,
    highlightId: string | null,
    disablePointerEvents: boolean,
    // Short popup for small embedded maps, where the full one fills the view
    compact?: boolean,
}

export default function Markers({
    wells,
    regionTranslations,
    highlightId,
    disablePointerEvents,
    compact = false,
}: props): JSX.Element {
    const { units } = useUnits();
    const { data: token } = useAuth().getAccessToken;

    // Logged-in users get the full well page; everyone else the result
    const wellHref = (id: string) => token ? `/well/${id}` : `/well/${id}/result`;

    const depthEn = (depth: number) =>
        units === 'feet' ? `${(depth * 3.281).toFixed(0)} ft` : `${depth} m`;
    const depthBn = (depth: number) =>
        units === 'feet' ? `${(depth * 3.281).toFixed(0)} ফুট` : `${depth} মিটার`;

    function getIcon(prediction: 0.5 | 1.5 | 2.5 | 3.5 | 4.5 | undefined): L.Icon<L.IconOptions> {
        const iconColor = (() => {
            switch (prediction) {
                case 0.5:
                    return 'green';
                case 1.5:
                    return 'lime';
                case 2.5:
                    return 'yellow';
                case 3.5:
                    return 'orange';
                case 4.5:
                    return 'red';
                default:
                    'blue';
            }
            return 'blue';
        })();

        return getMapPin(iconColor);
    }

    return (
        <>
            {wells.map((w, index) => {
                return (
                    <Marker
                        icon={getIcon(w.riskAssesment)}
                        key={index}
                        position={
                            (w.geolocation ?? w.mouzaGeolocation) as LatLngExpression
                        }
                        eventHandlers={{
                            add: (e) => {
                                if (w.id === highlightId) {
                                    setTimeout(() => e.target.openPopup(), 100);
                                }
                            }
                        }}
                    >
                        {w.id === highlightId && (
                            <Circle
                                center={(w.geolocation ?? w.mouzaGeolocation) as LatLngExpression}
                                radius={500}
                                pathOptions={{ color: 'cornflowerblue', fillOpacity: 0.1 }}
                            />
                        )}
                        {!disablePointerEvents && compact && (
                            <Popup maxWidth={220}>
                                <TranslatableText
                                    variant='body2'
                                    fontWeight='bold'
                                    english={`${predictionToRiskFactor(w.riskAssesment).english} risk`}
                                    bengali={`${predictionToRiskFactor(w.riskAssesment).bengali} ঝুঁকি`}
                                />
                                <TranslatableText
                                    variant='body2'
                                    english={`${w.mouza}, ${w.union}`}
                                    bengali={`${regionTranslations.Mouzas[(w.mouza!).toLowerCase()]}, ${regionTranslations.Unions[(w.union!).toLowerCase()]}`}
                                />
                                {w.depth != null && (
                                    <TranslatableText
                                        variant='body2'
                                        english={<>Depth: {depthEn(w.depth)}</>}
                                        bengali={<>গভীরতা: {depthBn(w.depth)}</>}
                                    />
                                )}
                                <TranslatableText
                                    variant='body2'
                                    english={<Link href={wellHref(w.id)}>View well →</Link>}
                                    bengali={<Link href={wellHref(w.id)}>কূপ দেখুন →</Link>}
                                />
                            </Popup>
                        )}
                        {!disablePointerEvents && !compact && (
                            <Popup>
                                <TranslatableText
                                    variant='body1'
                                    english={<>
                                        ID: <Link href={wellHref(w.id)}>{w.id}</Link>
                                    </>}
                                    bengali={<>
                                        আইডি: <Link href={wellHref(w.id)}>{w.id}</Link>
                                    </>}
                                />

                                <TranslatableText
                                    variant='body1'
                                    english={`Risk Factor: ${predictionToRiskFactor(w.riskAssesment).english}`}
                                    bengali={`ঝুঁকির মাত্রা: ${predictionToRiskFactor(w.riskAssesment).bengali}`}
                                />

                                <TranslatableText
                                    variant='body1'
                                    english={`Division: ${w.division}`}
                                    bengali={`
                                        ${regionTranslations.Divisions.division}:
                                        ${regionTranslations.Divisions[(w.division! as string).toLowerCase()]}
                                    `}
                                />

                                <TranslatableText
                                    variant='body1'
                                    english={`District: ${w.district}`}
                                    bengali={`
                                        ${regionTranslations.Districts.district}:
                                        ${regionTranslations.Districts[(w.district! as string).toLowerCase()]}
                                    `}
                                />

                                <TranslatableText
                                    variant='body1'
                                    english={`Upazila: ${w.upazila!}`}
                                    bengali={`
                                        ${regionTranslations.Upazilas.upazila}:
                                        ${regionTranslations.Upazilas[(w.upazila!).toLowerCase()]}
                                    `}
                                />

                                <TranslatableText
                                    variant='body1'
                                    english={`Union: ${w.union!}`}
                                    bengali={`
                                        ${regionTranslations.Unions.union}:
                                        ${regionTranslations.Unions[(w.union!).toLowerCase()]}
                                    `}
                                />

                                <TranslatableText
                                    variant='body1'
                                    english={`Mouza: ${w.mouza}`}
                                    bengali={`
                                        ${regionTranslations.Mouzas.mouza}:
                                        ${regionTranslations.Mouzas[(w.mouza!).toLowerCase()]}
                                    `}
                                />

                                <TranslatableText
                                    variant='body1'
                                    english={<>Depth: {depthEn(w!.depth as number)}</>}
                                    bengali={<>গভীরতা: {depthBn(w!.depth as number)}</>}
                                />

                                <TranslatableText
                                    variant='body1'
                                    english={`
                                        Drinking Source: ${w.wellInUse ? 'Yes' : 'No'}
                                    `}
                                    bengali={`
                                        পানীয় উৎস: ${w.wellInUse ? 'হ্যাঁ' : 'না'}
                                    `}
                                />

                                <Typography className='english' variant='body1'>

                                </Typography>

                                <Typography className='bengali' variant='body1'>
                                </Typography>

                                <TranslatableText
                                    variant='body1'
                                    english={`
                                        Well Staining: ${w.staining}
                                    `}
                                    bengali={
                                        (() => {
                                            const value = (() => {
                                                if (w.staining === 'red') return 'লালচে দাগ';
                                                if (w.staining === 'black') return 'কালো দাগ';
                                                if (w.staining === 'not sure') return 'নিশ্চিত না';
                                                if (!w.staining) return '';
                                                return w.staining;
                                            })();
                                            return (
                                                <>
                                                    দাগ: {value}
                                                </>
                                            );
                                        })()
                                    }
                                />

                                {
                                    (w.utensilStaining != null) &&
                                    <>
                                        <TranslatableText
                                            variant='body1'
                                            english={`
                                                Utensil Staining: ${w.utensilStaining}
                                            `}
                                            bengali={
                                                (() => {
                                                    const value = (() => {
                                                        if (w.utensilStaining === 'red') return 'লালচে দাগ';
                                                        if (w.utensilStaining === 'black') return 'কালো দাগ';
                                                        if (w.utensilStaining === undefined) return '';
                                                        return w.utensilStaining;
                                                    })();
                                                    return (
                                                        <>
                                                            হাড়ি-পাতিলের দাগ: {value}
                                                        </>
                                                    );
                                                })()
                                            }
                                        />
                                    </>
                                }
                            </Popup>
                        )}
                    </Marker>
                )}
            )}
        </>
    );
}
