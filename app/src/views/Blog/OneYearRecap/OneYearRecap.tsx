'use client';

import {
    Box,
    Button,
    Card,
    Divider,
    Link,
    List,
    ListItem,
    Stack,
    Typography,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import { ReactNode } from 'react';

function BlogCard({ children }: { children: ReactNode }) {
    return (
        <Card
            variant="outlined"
            sx={{
                width: '100%',
                marginBottom: '40px',
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                gap: '1rem',
                boxSizing: 'border-box',
            }}
        >
            {children}
        </Card>
    );
}

function StatCard({
    value,
    label,
    description,
}: {
    value: string;
    label: string;
    description?: string;
}) {
    return (
        <Card
            variant="outlined"
            sx={{
                flex: '1 1 200px',
                minWidth: '180px',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                gap: '0.5rem',
                backgroundColor: 'rgb(235, 249, 244)',
            }}
        >
            <Typography variant="h3" color="primary" fontWeight="bold">
                {value}
            </Typography>
            <Typography variant="h6" fontWeight="bold">
                {label}
            </Typography>
            {description && (
                <Typography variant="body2" color="text.secondary">
                    {description}
                </Typography>
            )}
        </Card>
    );
}

export default function OneYearRecap(): JSX.Element {
    return (
        <Box width="1200px" maxWidth="100vw" mx="auto" px={2}>
            <Typography variant="h3" textAlign="center" mb={1}>
                One Year of iArsenic: Building a Grassroots Movement for Safe Water
            </Typography>

            <Typography
                variant="subtitle1"
                textAlign="center"
                color="text.secondary"
                mb={4}
            >
                1 July 2025 – 1 July 2026
            </Typography>

            {/* Cover image */}
            <BlogCard>
                <img
                    src="/blog/launch-anniversary/blog-cover.png"
                    alt="One Year of iArsenic"
                    width="100%"
                />
                <Typography variant="h5" textAlign="center" width="100%" fontStyle="italic">
                    Our mission is to achieve an 80% reduction in exposure across Bangladesh within the next 5 years
                </Typography>
            </BlogCard>

            {/* Introduction */}
            <BlogCard>
                <Typography variant="h4">🎉 One Year Since Launch</Typography>

                <Typography>
                    One year ago today, the iArsenic app was officially launched at the Department of Public
                    Health Engineering (DPHE) Auditorium in Dhaka. What began as a research-backed tool for
                    arsenic risk prediction has grown into a living platform—collecting real data from real
                    wells, trusted by real users, and slowly building the community-level intelligence that
                    Bangladesh's arsenic crisis urgently needs.
                </Typography>

                <Typography>
                    We are proud to mark this milestone and to share what we have learned, built, and what
                    we are working toward next.
                </Typography>
            </BlogCard>

            {/* Stats */}
            <BlogCard>
                <Typography variant="h4">📊 By the Numbers</Typography>

                <Typography>
                    Over the past year, iArsenic users have collectively contributed a growing body of
                    real-world well data—the foundation of everything we do.
                </Typography>

                <Stack
                    direction="row"
                    flexWrap="wrap"
                    gap={2}
                    width="100%"
                    justifyContent="center"
                    mt={1}
                >
                    <StatCard
                        value="1,551"
                        label="Data Points Collected"
                        description="Total well records submitted since launch"
                    />
                    <StatCard
                        value="329"
                        label="Geolocated Wells"
                        description="Wells with precise GPS coordinates recorded"
                    />
                    <StatCard
                        value="15"
                        label="Registered Accounts"
                        description="Users actively contributing well data"
                    />
                    <StatCard
                        value="1st"
                        label="Well with Images"
                        description="Our first well record to include photographic documentation"
                    />
                </Stack>

                <Typography variant="body2" color="text.secondary" mt={1}>
                    Every data point represents a household, a community, and a decision about safe water.
                    These numbers are small today—but each one matters, and together they are building
                    something significant.
                </Typography>

                <Stack direction={{ xs: 'column', md: 'row' }} gap={2} width="100%" mt={1}>
                    <Box flex={1} component="figure" sx={{ m: 0 }}>
                        <Link href="/usage-charts" underline="none">
                            <img
                                src="/blog/launch-anniversary/1YearChart.png"
                                alt="Data points collected over the past year"
                                width="100%"
                                style={{ display: 'block' }}
                            />
                        </Link>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            fontStyle="italic"
                            component="figcaption"
                            sx={{ display: 'block', mt: 0.5, textAlign: 'center' }}
                        >
                            Usage has been growing since launch — view the full charts
                        </Typography>
                    </Box>
                    <Box flex={1} component="figure" sx={{ m: 0 }}>
                        <Link href="/map" underline="none">
                            <img
                                src="/blog/launch-anniversary/1YearMap.png"
                                alt="Map of geolocated wells"
                                width="100%"
                                style={{ display: 'block' }}
                            />
                        </Link>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            fontStyle="italic"
                            component="figcaption"
                            sx={{ display: 'block', mt: 0.5, textAlign: 'center' }}
                        >
                            Geolocation confirmed datapoints entered since launch
                        </Typography>
                    </Box>
                </Stack>
            </BlogCard>

            {/* New Features */}
            <BlogCard>
                <Typography variant="h4">🆕 New Features: User Accounts</Typography>

                <Typography>
                    This year we introduced <strong>user accounts</strong>, a foundational step that
                    transforms iArsenic from a one-off risk checker into a persistent, personalised
                    platform. With accounts, contributors can:
                </Typography>

                <List dense>
                    <ListItem>
                        <Typography>
                            • Save and revisit well records they have submitted
                        </Typography>
                    </ListItem>
                    <ListItem>
                        <Typography>
                            • Build a documented history of wells in their area
                        </Typography>
                    </ListItem>
                    <ListItem>
                        <Typography>
                            • Attach photos to well records—enabling richer, more verifiable documentation
                        </Typography>
                    </ListItem>
                    <ListItem>
                        <Typography>
                            • Contribute to a shared dataset that grows more powerful with every entry
                        </Typography>
                    </ListItem>
                </List>

                <Typography>
                    The first well to include images is a landmark moment for the project. Photo
                    documentation opens the door to visual verification, quality assurance, and eventually
                    community-led monitoring of specific wells over time.
                </Typography>
            </BlogCard>

            {/* Partnership */}
            <BlogCard>
                <Typography variant="h4">🤝 New Partnership: Accio Research</Typography>

                <Stack direction={{ xs: 'column', sm: 'row' }} gap={3} alignItems="center" width="100%">
                    <Box width={{ xs: '60%', sm: '30%' }} flexShrink={0} alignSelf="center">
                        <Link href="https://accioresearch.com/" target="_blank" rel="noopener noreferrer">
                            <img
                                src="/contributors/accio-research.png"
                                alt="Accio Research"
                                width="100%"
                                style={{ display: 'block' }}
                            />
                        </Link>
                    </Box>
                    <Box flex={1}>
                        <Typography mb={2}>
                            We are proud to announce a new collaboration with{' '}
                            <Link href="https://accioresearch.com/" target="_blank" rel="noopener noreferrer"><strong>Accio Research</strong></Link>, a private research organisation committed to
                            translating scientific insight into real-world impact. Accio Research joins
                            iArsenic as a sponsor and NGO partner, supporting the platform's mission to
                            reduce arsenic exposure across Bangladesh through data, technology, and
                            community engagement.
                        </Typography>
                        <Typography>
                            This partnership represents a significant step in building the private-sector
                            and civil society coalition that large-scale public health challenges require.
                            With Accio Research's support, we can accelerate both the development of the
                            platform and our on-the-ground fieldwork.
                        </Typography>
                    </Box>
                </Stack>
            </BlogCard>

            {/* Mission */}
            <BlogCard>
                <Typography variant="h4">🌊 Our Mission: Reducing Exposure to Toxic Drinking Water</Typography>

                <Typography>
                    Arsenic contamination of groundwater remains one of the most severe public health
                    challenges in Bangladesh. More than 20 million people still drink arsenic-contaminated
                    water—often unaware of the invisible risk accumulating in their bodies over years and
                    decades. The consequences are devastating: cancers, skin lesions, cardiovascular disease,
                    and developmental harm in children.
                </Typography>

                <Typography>
                    The mission of iArsenic is straightforward: <strong>an 80% reduction in exposure to
                    unsafe arsenic is potentially possible in 5 years.</strong> We believe that knowledge
                    is the first line of defence—and that equipping individuals and communities with
                    reliable, accessible tools is the most durable path to change.
                </Typography>
            </BlogCard>

            {/* Why top-down is stalling */}
            <BlogCard>
                <Typography variant="h4">⚠️ Why the Top-Down Approach Is Losing Momentum</Typography>

                <Typography>
                    Despite decades of investment, government-led arsenic mitigation in Bangladesh has
                    struggled to keep pace with the scale of the problem.{' '}
                    <Link
                        href="https://www.thedailystar.net/opinion/views/news/why-the-drive-arsenic-safe-drinking-water-losing-momentum-4179646"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        A recent analysis in The Daily Star
                    </Link>{' '}
                    highlights how the drive for arsenic-safe drinking water is losing momentum—hampered by
                    funding gaps, institutional fragmentation, and the sheer difficulty of reaching
                    dispersed rural communities through centralised programmes alone.
                </Typography>

                <Typography>
                    Top-down approaches—national mapping surveys, government well-testing programmes,
                    infrastructure rollouts—are essential but insufficient on their own. They move slowly,
                    depend on sustained political will and donor funding, and often fail to reach the most
                    remote and vulnerable households. When momentum stalls at the top, the burden falls
                    silently on the communities least equipped to bear it.
                </Typography>

                <Typography>
                    This is the gap iArsenic is designed to fill.
                </Typography>
            </BlogCard>

            {/* Grassroots approach */}
            <BlogCard>
                <Typography variant="h4">🌱 A Bottom-Up, Grassroots Solution</Typography>

                <Typography>
                    iArsenic takes a complementary approach: instead of waiting for centralised action,
                    we empower <strong>individuals</strong> to assess the risk of their own wells—right
                    now, with the information they already have. No laboratory, no waiting list, no
                    government approval required.
                </Typography>

                <Typography>
                    By collecting well data from the ground up—submitted by households, field workers, and
                    local health volunteers—we are building a community-generated map of arsenic risk that
                    grows more accurate and more granular with every record added. This data is not a
                    replacement for official surveys; it is a living complement to them, filling in the
                    gaps between official testing cycles and surfacing emerging risk patterns that
                    top-down surveys may miss entirely.
                </Typography>

                <Typography>
                    Secondarily, this data is made available to local DPHE offices and health authorities,
                    giving frontline engineers and officials a richer, more current picture of their
                    districts than any centralised dataset alone can provide. When the top-down system
                    stalls, the bottom-up system keeps moving—and when the top-down system does act, it
                    acts with better information.
                </Typography>

                <Box
                    sx={{
                        backgroundColor: 'rgb(235, 249, 244)',
                        borderLeft: '4px solid',
                        borderColor: 'primary.main',
                        padding: '1rem 1.5rem',
                        borderRadius: '0 4px 4px 0',
                    }}
                >
                    <Typography fontStyle="italic">
                        iArsenic facilitates empowerment from the bottom up, allowing regular people to take expert action on their own health.
                    </Typography>
                </Box>
            </BlogCard>

            {/* What's next */}
            <BlogCard>
                <Typography variant="h4">🔭 What's Next: From Mapping to Action</Typography>

                <Typography>
                    Knowing which wells are dangerous is the first step. In the coming year, we aim to
                    move from identification to intervention.
                </Typography>

                <Divider sx={{ my: 1 }} />

                <Stack direction={{ xs: 'column', md: 'row' }} gap={3} alignItems="center" width="100%">
                    <Box width={{ xs: '100%', md: '25%' }} flexShrink={0} component="figure" sx={{ m: 0 }}>
                        <Box sx={{ maxWidth: { xs: '325px', md: 'none' }, mx: 'auto' }}>
                            <Link href="/well/43f25546-4a5e-43bb-a18c-e90934344392" underline="none">
                                <img
                                    src="/blog/launch-anniversary/MoPublicEngagement.jpeg"
                                    alt="Dr Mohammad Hoque engaging with the local community"
                                    width="100%"
                                    style={{ display: 'block' }}
                                />
                            </Link>
                        </Box>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            fontStyle="italic"
                            component="figcaption"
                            sx={{ display: 'block', mt: 0.5, textAlign: 'center' }}
                        >
                            Dr Mo Hoque discussing arsenic risk with a community member during fieldwork in rural Bangladesh
                        </Typography>
                    </Box>
                    <Box flex={1}>
                        <Typography variant="h6" mb={1}>📚 Lasting Community Knowledge</Typography>
                        <Typography>
                            Perhaps most importantly, we aim to leave communities with <strong>lasting knowledge</strong>—not
                            just a fixed well, but an understanding of what makes water safe or unsafe, how to
                            read risk signals, and how to use tools like iArsenic to monitor their water sources
                            over time. A community that understands its own water is resilient in a way that no
                            external intervention can fully replicate.
                        </Typography>
                    </Box>
                </Stack>

                <Divider sx={{ my: 1 }} />

                <Stack direction={{ xs: 'column', md: 'row' }} gap={3} alignItems="center" width="100%">
                    <Box flex={1}>
                        <Typography variant="h6" mb={1}>🔬 Identifying and Testing Dangerous Wells</Typography>
                        <Typography mb={2}>
                            As our dataset grows, we are developing the capability to flag wells with high
                            predicted arsenic risk for targeted physical testing. Our aim is to confirm risk
                            assessments in the field and prioritise the wells where intervention will have the
                            greatest impact.
                        </Typography>
                        <Typography variant="h6" mb={1}>🏗️ Digging Deeper: Structural Remediation</Typography>
                        <Typography>
                            For confirmed high-risk wells, one of the most effective and durable solutions is
                            deepening the well—drawing water from geological layers below the arsenic-contaminated
                            zone. We hope to partner with local engineers and DPHE to support well-deepening
                            efforts in identified hotspot communities, turning data into direct action.
                        </Typography>
                    </Box>
                    <Box width={{ xs: '100%', md: '25%' }} flexShrink={0} component="figure" sx={{ m: 0 }}>
                        <Box sx={{ maxWidth: { xs: '325px', md: 'none' }, mx: 'auto' }}>
                            <Link href="/well/43f25546-4a5e-43bb-a18c-e90934344392" underline="none">
                                <img
                                    src="/blog/launch-anniversary/MoTesting.jpeg"
                                    alt="Dr Mohammad Hoque conducting well testing in the field"
                                    width="100%"
                                    style={{ display: 'block' }}
                                />
                            </Link>
                        </Box>
                        <Typography
                            variant="caption"
                            color="text.secondary"
                            fontStyle="italic"
                            component="figcaption"
                            sx={{ display: 'block', mt: 0.5, textAlign: 'center' }}
                        >
                            Conducting an on the spot test confirming the water was safe from arsenic
                        </Typography>
                    </Box>
                </Stack>
            </BlogCard>

            {/* CTA */}
            <BlogCard>
                <Typography variant="h4">🤝 Get Involved</Typography>

                <Typography>
                    iArsenic grows stronger with every person who uses it. Whether you are a field worker,
                    an engineer, a public health researcher, or someone who simply wants to know whether
                    your well is safe—your contribution matters.
                </Typography>

                <List dense>
                    <ListItem>
                        <Typography>
                            • <strong>Use the app</strong> to check your well and submit data
                        </Typography>
                    </ListItem>
                    <ListItem>
                        <Typography>
                            • <strong>Share it</strong> with colleagues, field teams, and communities who
                            could benefit
                        </Typography>
                    </ListItem>
                    <ListItem>
                        <Typography>
                            • <strong>Get in touch</strong> if you are a researcher, NGO, or local
                            authority interested in collaboration
                        </Typography>
                    </ListItem>
                </List>

                <Stack width="100%" alignItems="center" mt={1}>
                    <Link href="https://iarsenic.com">
                        <Button
                            variant="outlined"
                            sx={{ width: '240px', textTransform: 'none' }}
                        >
                            <Typography variant="h6">🌐 Open iArsenic →</Typography>
                        </Button>
                    </Link>
                </Stack>

                <Button
                    sx={{
                        width: '30rem',
                        maxWidth: '90%',
                        height: '5rem',
                        marginTop: '0.5rem',
                        alignSelf: 'center',
                    }}
                    onClick={() => {
                        window.location.href =
                            'mailto:contact@iarsenic.com?subject=One Year Recap Blog';
                    }}
                    variant="contained"
                    startIcon={<EmailIcon />}
                >
                    <Typography>Get in touch</Typography>
                </Button>
            </BlogCard>
        </Box>
    );
}
