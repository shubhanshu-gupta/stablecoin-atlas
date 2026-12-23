import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import { CORRIDORS, JURISDICTIONS } from '@/lib/data';
import Wizard from './Wizard';

interface Props {
    params: Promise<{ corridor: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { corridor: corridorId } = await params;
    const corridor = CORRIDORS.find((c) => c.id === corridorId);
    if (!corridor) return { title: 'Not Found' };
    const name = (id: string) => JURISDICTIONS.find(j => j.id === id)?.country_or_region || id.toUpperCase();
    const from = name(corridor.source_jurisdiction_id);
    const to = name(corridor.target_jurisdiction_id);
    return {
        title: `Send Money from ${from} to ${to} with Stablecoins`,
        description: `A step-by-step stablecoin playbook for ${from} to ${to} transfers: regulated on- and off-ramps, which stablecoin to use, and a safety checklist.`,
        alternates: { canonical: `https://stablecoinatlas.app/playbooks/${corridor.id}` },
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
            <Wizard corridor={corridorData} />
        </div>
    );
}
