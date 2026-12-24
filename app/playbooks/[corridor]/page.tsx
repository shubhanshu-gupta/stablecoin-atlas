import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { CORRIDORS, JURISDICTIONS } from '@/lib/data';
import JsonLd from '@/components/JsonLd';
import { absoluteUrl, breadcrumbJsonLd, fitDescription } from '@/lib/seo';
import Wizard from './Wizard';

interface Props {
    params: Promise<{ corridor: string }>;
}

/** Place name for running text: "the United Kingdom", "the European Union", "Singapore". */
function placeName(id: string): string {
    const name = JURISDICTIONS.find(j => j.id === id)?.country_or_region || id.toUpperCase();
    return /^(United|European)\b/.test(name) ? `the ${name}` : name;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { corridor: corridorId } = await params;
    const corridor = CORRIDORS.find((c) => c.id === corridorId);
    if (!corridor) return { title: 'Not Found' };
    const from = placeName(corridor.source_jurisdiction_id);
    const to = placeName(corridor.target_jurisdiction_id);
    const capFrom = from.replace(/^the /, 'The ');
    return {
        title: `How Do You Send Money from ${from} to ${to} with Stablecoins?`,
        description: fitDescription(`${capFrom} to ${to} with stablecoins, step by step: which regulated coin to use, how to convert at each end, and a safety checklist.`),
        alternates: { canonical: absoluteUrl(`/playbooks/${corridor.id}`) },
    };
}

export async function generateStaticParams() {
    return CORRIDORS.map((c) => ({
        corridor: c.id,
    }));
}

export default async function PlaybookPage({ params }: Props) {
    const { corridor: corridorId } = await params;
    const corridor = CORRIDORS.find((c) => c.id === corridorId);

    if (!corridor) {
        notFound();
    }

    const sourceName = JURISDICTIONS.find(j => j.id === corridor.source_jurisdiction_id)?.country_or_region || corridor.source_jurisdiction_id;
    const targetName = JURISDICTIONS.find(j => j.id === corridor.target_jurisdiction_id)?.country_or_region || corridor.target_jurisdiction_id;

    const corridorData = {
        id: corridor.id,
        source: corridor.source_jurisdiction_id,
        target: corridor.target_jurisdiction_id,
        sourceName,
        targetName,
    };

    return (
        <div className="min-h-screen pt-32 pb-20 px-4">
            <JsonLd data={breadcrumbJsonLd([
                { name: 'Playbooks', path: '/playbooks' },
                { name: `${sourceName} to ${targetName}`, path: `/playbooks/${corridor.id}` },
            ])} />
            <Wizard corridor={corridorData} />
        </div>
    );
}
