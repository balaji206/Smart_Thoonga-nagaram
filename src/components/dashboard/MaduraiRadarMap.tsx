import dynamic from 'next/dynamic';

const DynamicMap = dynamic(() => import('./MaduraiRadarMapInner'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full bg-zinc-950 flex flex-col items-center justify-center border-t border-primary/20">
            <div className="w-12 h-12 rounded-full border-t-2 border-primary animate-spin" />
            <p className="text-primary mt-4 font-bold tracking-widest uppercase text-[10px] animate-pulse">Initializing Geo-Radar...</p>
        </div>
    )
});

export default function MaduraiRadarMap({ reports = [] }: { reports: any[] }) {
    return <DynamicMap reports={reports} />;
}
