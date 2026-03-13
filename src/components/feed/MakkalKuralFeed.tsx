"use client";

import { useMemoFirebase, useCollection } from '@/firebase';
import { collection, query, limit } from 'firebase/firestore';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MapPin, Clock, CheckCircle2, Loader2, AlertTriangle, UserPlus } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';

interface Report {
  id: string;
  beforeImageUrl: string;
  afterImageUrl?: string;
  location: string;
  timestamp: any;
  wasteTypeBadge: string;
  status: 'Reported' | 'Assigned' | 'Cleaning' | 'Resolved';
  workerId?: string;
  workerIds?: string[];
  resolutionTime?: string;
  reporterName?: string;
}

export default function MakkalKuralFeed() {
  const db = useFirestore();
  const { user } = useAuth();

  const reportsQuery = useMemoFirebase(() => {
    return query(collection(db, 'reports'), limit(20));
  }, [db]);

  const { data: reports, isLoading } = useCollection<Report>(reportsQuery);

  const getStatusIcon = (status: Report['status']) => {
    switch (status) {
      case 'Reported': return <AlertTriangle className="w-4 h-4 text-accent" />;
      case 'Assigned': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'Cleaning': return <Loader2 className="w-4 h-4 animate-spin text-secondary" />;
      case 'Resolved': return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      default: return null;
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Recently';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Fetching city news...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-headline font-bold text-foreground flex items-center gap-3">
          <span>🔔</span> Madurai Makkal Kural
        </h2>
        <Badge variant="outline" className="border-accent text-accent animate-pulse font-bold px-4 py-1">Live Feed</Badge>
      </div>

      {!reports || reports.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-3xl bg-muted/20">
          <p className="text-muted-foreground italic font-medium">No reports found in your area yet. Be the first to help Madurai!</p>
        </div>
      ) : (
        reports.map((report) => (
          <Card key={report.id} className="overflow-hidden border-border bg-card shadow-lg hover:shadow-2xl transition-all duration-300 rounded-3xl">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row h-full">
                {/* Left Side: Citizen Report */}
                <div className="flex-1 p-6 border-r border-dashed border-border/50">
                  <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-4 bg-muted shadow-inner">
                    <Image 
                      src={report.beforeImageUrl || 'https://picsum.photos/seed/waste/400/300'} 
                      alt="Before" 
                      fill 
                      className="object-cover" 
                    />
                    <Badge className="absolute top-4 left-4 bg-black/70 backdrop-blur-md text-white font-bold">BEFORE</Badge>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-sm font-medium text-foreground">
                      <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                        <MapPin className="w-4 h-4" />
                      </div>
                      {(() => {
                        const latMatch = report.location?.match(/Lat:\s*([0-9.-]+)/);
                        const lonMatch = report.location?.match(/Lon:\s*([0-9.-]+)/);
                        const mapsUrl = latMatch && lonMatch
                          ? `https://www.google.com/maps?q=${latMatch[1]},${lonMatch[1]}`
                          : `https://www.google.com/maps/search/${encodeURIComponent((report.location || 'Madurai') + ', Madurai, Tamil Nadu')}`;
                        return (
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="truncate text-accent hover:underline cursor-pointer"
                            title="View on Google Maps"
                          >
                            {report.location}
                          </a>
                        );
                      })()}
                    </div>
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="capitalize px-4 py-1 font-bold">
                        {report.wasteTypeBadge?.replace('_', ' ') || 'Waste'}
                      </Badge>
                      <span className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {formatDate(report.timestamp)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-border/40">
                      <p className="text-xs italic text-muted-foreground font-medium">Reported by @{report.reporterName || 'Citizen'}</p>
                      {user?.primaryRole === 'municipality' && report.status === 'Reported' && (
                        <Button size="sm" className="bg-accent hover:bg-accent/90 text-white font-bold h-9 gap-2 shadow-md" asChild>
                          <Link href={`/dashboard/municipality/assign-crew?reportId=${report.id}&ward=${report.location}`}>
                            <UserPlus className="w-4 h-4" /> Assign Crew
                          </Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right Side: Progress */}
                <div className="flex-1 p-6 bg-muted/10">
                  <div className="h-full flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-xs font-extrabold text-foreground uppercase tracking-widest">Progress Tracker</span>
                      <Badge variant={report.status === 'Resolved' ? 'default' : 'outline'} className={`${report.status === 'Resolved' ? 'bg-green-600' : 'border-primary text-primary'} font-bold`}>
                        {report.status}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between mb-8 px-4 relative">
                      <div className="absolute top-1.5 left-4 right-4 h-1 bg-muted rounded-full z-0" />
                      {['Reported', 'Assigned', 'Cleaning', 'Resolved'].map((step, idx) => {
                        const statusOrder = ['Reported', 'Assigned', 'Cleaning', 'Resolved'];
                        const isActive = step === report.status;
                        const isCompleted = statusOrder.indexOf(report.status as any) >= idx;
                        return (
                          <div key={step} className="flex flex-col items-center gap-2 relative z-10">
                            <div className={`w-4 h-4 rounded-full border-2 border-background shadow-sm transition-all duration-500 ${isCompleted ? 'bg-secondary' : 'bg-muted'} ${isActive ? 'ring-4 ring-primary/30 scale-125' : ''}`} title={step} />
                          </div>
                        )
                      })}
                    </div>

                    {report.status === 'Resolved' && report.afterImageUrl ? (
                      <div className="space-y-4">
                        <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-muted shadow-lg">
                          <Image src={report.afterImageUrl} alt="After" fill className="object-cover" />
                          <Badge className="absolute top-4 left-4 bg-green-600/90 backdrop-blur-md text-white font-bold">RESOLVED</Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-card p-3 rounded-xl border border-border shadow-sm">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Worker</span>
                            <span className="font-extrabold text-foreground">@{report.workerId || 'Worker'}</span>
                          </div>
                          <div className="bg-card p-3 rounded-xl border border-border shadow-sm">
                            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">Time</span>
                            <span className="font-extrabold text-accent">{report.resolutionTime || 'Quickly'}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-4 border-2 border-dashed border-border/50 rounded-2xl bg-card shadow-inner">
                        <div className="w-12 h-12 bg-muted/50 rounded-full flex items-center justify-center">
                          {getStatusIcon(report.status)}
                        </div>
                        <p className="text-sm font-bold text-foreground leading-relaxed italic">
                          {report.status === 'Assigned' ? 'A worker has been dispatched to this hotspot!' : 
                           report.status === 'Cleaning' ? 'The sanitation team is currently at the site.' :
                           'Our system is routing your report to the nearest ward official.'}
                        </p>
                        {report.workerIds && report.workerIds.length > 0 && (
                          <div className="mt-2 text-xs text-secondary font-extrabold bg-secondary/10 px-4 py-2 rounded-full">
                            Assigned Crew: {report.workerIds.join(', ')}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}