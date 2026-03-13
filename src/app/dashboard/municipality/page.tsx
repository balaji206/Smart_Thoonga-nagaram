"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
  MapPin, AlertTriangle, CheckCircle, TrendingUp, Users, ShieldAlert,
  Layers, UserPlus, ClipboardList, Loader2, Trophy, Star, ArrowRight, Zap
} from 'lucide-react';
import Navbar from '@/components/navigation/Navbar';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/lib/language-context';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useFirestore, useMemoFirebase, useCollection, useUser } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';

const MaduraiMap = dynamic(() => import('@/components/dashboard/MaduraiRadarMap'), { ssr: false });

const chartData = [
  { name: 'Mon', reports: 40 },
  { name: 'Tue', reports: 30 },
  { name: 'Wed', reports: 65 },
  { name: 'Thu', reports: 45 },
  { name: 'Fri', reports: 90 },
  { name: 'Sat', reports: 120 },
  { name: 'Sun', reports: 80 },
];

export default function MunicipalityDashboard() {
  const { t } = useLanguage();
  const db = useFirestore();
  const { user: authUser, isUserLoading } = useUser();
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const pendingReportsQuery = useMemoFirebase(() => {
    if (!mounted || isUserLoading || !authUser) return null;
    return query(
      collection(db, 'reports'),
      where('status', '==', 'Reported'),
      limit(15)
    );
  }, [db, mounted, isUserLoading, authUser]);

  const { data: pendingReports, isLoading: reportsLoading } = useCollection(pendingReportsQuery);

  const topWorkersQuery = useMemoFirebase(() => {
    if (!mounted || isUserLoading || !authUser) return null;
    // We remove the orderBy to rule out permission issues related to missing indexes
    // We will sort in-memory for the Honor Roll
    return query(
      collection(db, 'users'),
      where('primaryRole', '==', 'worker'),
      limit(20)
    );
  }, [db, mounted, isUserLoading, authUser]);

  const { data: rawWorkers, isLoading: workersLoading } = useCollection(topWorkersQuery);

  // In-memory sorting for Top Workers
  const sortedWorkers = rawWorkers
    ? [...rawWorkers].sort((a, b) => (b.credits || 0) - (a.credits || 0)).slice(0, 5)
    : [];

  if (!mounted || isUserLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto p-4 lg:p-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-white/5 pb-8">
          <div className="space-y-1">
            <h1 className="text-4xl font-headline font-bold text-primary tracking-tight">
              {t('municipality.title')}
            </h1>
            <p className="text-muted-foreground font-medium italic">
              Madurai Command Center: AI-Powered Radar & Crew Dispatch
            </p>
          </div>
          <div className="flex gap-3 w-full md:w-auto relative z-50">
            <button
              onClick={() => window.location.href = "/dashboard/municipality/fraud-logs"}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 border border-primary/20 text-primary hover:bg-primary/10 h-12 font-bold rounded-xl px-4 transition-colors relative z-50 pointer-events-auto cursor-pointer"
            >
              <ShieldAlert className="w-5 h-5" /> {t('municipality.fraudLogs')}
            </button>
            <button
              onClick={() => window.location.href = "/dashboard/municipality/create-event"}
              className="flex-1 md:flex-none flex items-center justify-center bg-primary text-background gap-2 font-bold h-12 px-8 shadow-2xl hover:bg-primary/90 rounded-xl transition-colors relative z-50 pointer-events-auto cursor-pointer"
            >
              <MapPin className="w-5 h-5" /> {t('municipality.createEvent')}
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: t('municipality.pending'), val: pendingReports?.length || '0', sub: 'Urgent assignment', icon: AlertTriangle, color: 'text-secondary' },
            { label: t('municipality.resolution'), val: '92%', sub: 'City efficiency', icon: CheckCircle, color: 'text-green-500' },
            { label: t('municipality.totalWaste'), val: '18.2 t', sub: 'Weekly total', icon: TrendingUp, color: 'text-accent' },
            { label: t('municipality.activeWorkers'), val: '342', sub: 'Across 100 Wards', icon: Users, color: 'text-primary' },
          ].map((stat, i) => (
            <Card key={i} className="bg-card border-white/5 shadow-xl hover:border-primary/20 transition-all rounded-3xl overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
                <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{stat.label}</CardTitle>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </CardHeader>
              <CardContent className="relative z-10">
                <div className="text-3xl font-bold font-headline">{stat.val}</div>
                <p className="text-[10px] text-muted-foreground mt-1 font-bold">{stat.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 border-white/5 overflow-hidden shadow-2xl rounded-[2.5rem] bg-black">
            <CardHeader className="bg-gradient-to-r from-card to-background border-b border-white/5 flex flex-row items-center justify-between py-5">
              <CardTitle className="font-headline flex items-center gap-3 text-xl text-primary">
                <Layers className="w-6 h-6" /> Madurai Waste Radar
              </CardTitle>
              <Badge variant="outline" className="text-primary border-primary/40 animate-pulse font-bold tracking-widest px-4 py-1">LIVE DATA</Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[600px] relative overflow-hidden bg-zinc-950">
                <MaduraiMap reports={pendingReports || []} />

                <div className="absolute bottom-6 left-6 bg-card/90 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 shadow-2xl text-xs space-y-4 w-60 z-10">
                  <p className="font-bold border-b border-white/10 pb-2 text-primary flex items-center gap-2 text-[10px] uppercase tracking-[0.2em]">
                    <Zap className="w-4 h-4" /> Radar Legend
                  </p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-secondary shadow-[0_0_10px_rgba(249,115,22,1)]" />
                        <span className="font-bold text-white">Critical Wet Waste</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-primary shadow-[0_0_10px_rgba(255,215,0,1)]" />
                        <span className="font-bold text-white">Pending Collection</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-white/5 bg-card shadow-2xl rounded-[2.5rem] overflow-hidden flex flex-col">
            <CardHeader className="bg-muted/30 border-b border-white/5 py-6">
              <CardTitle className="font-headline text-primary flex items-center gap-3 text-lg">
                <ClipboardList className="w-5 h-5 text-accent" /> Dispatch Center
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-auto">
              <div className="divide-y divide-white/5">
                {reportsLoading ? (
                  <div className="p-16 text-center text-sm text-muted-foreground flex flex-col items-center gap-4">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    <p className="font-bold uppercase tracking-widest text-[9px]">Syncing Radar...</p>
                  </div>
                ) : !pendingReports || pendingReports.length === 0 ? (
                  <div className="p-20 text-center text-sm text-muted-foreground italic font-medium">All zones currently clear.</div>
                ) : (
                  pendingReports.map((report) => (
                    <div key={report.id} className="p-6 hover:bg-white/5 transition-all flex items-center justify-between group">
                      <div className="space-y-1.5 flex-1 pr-4 overflow-hidden">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white truncate uppercase tracking-tighter">
                            {report.location?.split(',')[0] || 'Madurai Grid'}
                          </span>
                          {report.isWetWaste && <Badge className="bg-secondary text-white text-[7px] font-black h-3.5 px-1">+5 XP</Badge>}
                        </div>
                        <p className="text-[10px] text-muted-foreground font-bold italic truncate">Reported by @{report.reporterName || 'Citizen'}</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          window.location.href = `/dashboard/municipality/assign-crew?reportId=${report.id}&ward=${encodeURIComponent(report.location || 'Madurai')}`;
                        }}
                        className="h-9 text-[9px] font-bold bg-primary text-black hover:bg-primary/80 shadow-lg rounded-xl px-4 shrink-0 flex items-center justify-center transition-colors cursor-pointer relative z-50 pointer-events-auto"
                      >
                        <UserPlus className="w-3.5 h-3.5 mr-1.5 pointer-events-none" /> Dispatch
                      </button>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
          <Card className="border-white/5 shadow-2xl rounded-[2.5rem] bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 border-b border-white/5">
              <CardTitle className="font-headline text-primary flex items-center gap-3 text-lg">
                <Trophy className="w-5 h-5" /> City Honor Roll
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-8 space-y-6">
              {workersLoading ? (
                <div className="py-12 flex flex-col items-center gap-2">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : sortedWorkers.length === 0 ? (
                <p className="text-center py-10 text-sm text-muted-foreground italic">Ranking city heroes...</p>
              ) : (
                sortedWorkers.map((worker, i) => (
                  <div key={worker.id} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-primary/10 transition-all border border-transparent hover:border-primary/20">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <Avatar className="w-12 h-12 border-2 border-primary shadow-xl">
                          <AvatarImage src={`https://picsum.photos/seed/worker-${worker.id}/100/100`} />
                          <AvatarFallback className="bg-zinc-800 text-primary font-bold">{worker.fullName?.[0]}</AvatarFallback>
                        </Avatar>
                        {i < 3 && (
                          <div className={`absolute -top-2 -right-2 w-6 h-6 rounded-full flex items-center justify-center text-[10px] text-black shadow-lg ${i === 0 ? 'bg-primary' : i === 1 ? 'bg-secondary' : 'bg-accent'}`}>
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </div>
                        )}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">{worker.fullName}</h4>
                        <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{worker.credits || 0} Credits</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="border-primary/30 text-primary text-[9px] font-black h-6">
                      #{i + 1}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 border-white/5 shadow-2xl rounded-[2.5rem] bg-card">
            <CardHeader className="flex flex-row items-center justify-between py-6">
              <CardTitle className="font-headline text-2xl text-primary">City Cleanup Velocity</CardTitle>
              <TrendingUp className="w-6 h-6 text-primary opacity-50" />
            </CardHeader>
            <CardContent className="h-[350px] pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.05} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" stroke="#666" />
                  <YAxis axisLine={false} tickLine={false} fontSize={12} fontWeight="bold" stroke="#666" />
                  <Tooltip
                    cursor={{ fill: 'rgba(255, 215, 0, 0.05)' }}
                    contentStyle={{ backgroundColor: '#0A0A0A', borderRadius: '1rem', border: '1px solid #FFD700', color: '#fff' }}
                  />
                  <Bar dataKey="reports" fill="#FFD700" radius={[8, 8, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* AI Predictive Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pb-12">
          <Card className="border-secondary/20 bg-secondary/5 shadow-2xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="border-b border-primary/10 pb-4 flex flex-row items-center justify-between">
              <CardTitle className="font-headline text-secondary flex items-center gap-3 text-lg">
                <Zap className="w-5 h-5 text-accent animate-pulse" /> AI Event Predictor
              </CardTitle>
              <Badge variant="outline" className="text-secondary border-secondary/40 font-bold tracking-widest px-3 py-1 bg-secondary/10">BETA</Badge>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-xl bg-background/50 border border-primary/10 shadow-inner">
                <div className="bg-secondary/20 p-2 rounded-lg text-secondary min-w-[70px] flex items-center justify-center border border-secondary/20 shadow-md">
                  <span className="font-bold text-[10px] uppercase text-center tracking-widest">Festival</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Tomorrow: Meenakshi Amman Temple Event</h4>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Based on local news sentiment and historical data, expected footfall is 50,000+.
                    <strong className="text-secondary ml-1 block mt-1 bg-secondary/10 inline-block px-2 py-0.5 rounded">Predicted Waste: +12.5 tons (mostly organic and plastic).</strong>
                  </p>
                  <div className="mt-3 flex gap-2">
                    <Badge variant="outline" className="border-primary text-primary text-[9px] uppercase tracking-widest font-black shadow-sm">High Alert</Badge>
                    <Badge variant="outline" className="border-accent text-accent text-[9px] uppercase tracking-widest shadow-sm">Allocate +15 Workers</Badge>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4 p-4 rounded-xl bg-background/50 border border-primary/10 shadow-inner">
                <div className="bg-primary/20 p-2 rounded-lg text-primary min-w-[70px] flex items-center justify-center border border-primary/20 shadow-md">
                  <span className="font-bold text-[10px] uppercase text-center tracking-widest">Weather</span>
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Next Week: Heavy Rainfall Warning</h4>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    Heavy rains predicted. High risk of clogged drains in low-lying wards (Simmakkal).
                    <strong className="text-primary ml-1 block mt-1 bg-primary/10 inline-block px-2 py-0.5 rounded text-black dark:text-primary">Action: Pre-clear wet waste hotspots immediately.</strong>
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-card shadow-2xl rounded-[2.5rem] overflow-hidden">
            <CardHeader className="border-b border-primary/10 pb-4">
              <CardTitle className="font-headline text-primary flex items-center gap-3 text-lg">
                <Star className="w-5 h-5 text-accent" /> Recommended Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors shadow-sm">
                <h4 className="font-bold text-white text-sm">Deploy Emergency Crew to Ward 32</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Waste buildup has crossed the 80% threshold based on AI radar predictions. Immediate dispatch required.</p>
                <Button size="sm" className="mt-3 text-[10px] h-8 font-bold bg-primary text-black hover:bg-primary/80 shadow-md">Authorize Deployment</Button>
              </div>
              <div className="p-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-colors shadow-sm">
                <h4 className="font-bold text-white text-sm">Approve Pending Bonuses</h4>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">24 workers have completed high-priority tasks and are awaiting credit payout verification.</p>
                <Button size="sm" variant="outline" className="mt-3 text-[10px] h-8 font-bold text-primary border-primary/40 hover:bg-primary/10 shadow-md bg-transparent">Review Bonuses</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}