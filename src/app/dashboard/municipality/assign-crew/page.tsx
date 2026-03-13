"use client";

import { Suspense, useState, useEffect } from 'react';
import Navbar from '@/components/navigation/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, UserPlus, Zap, Users, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useFirestore, useMemoFirebase, useCollection, useUser } from '@/firebase';
import { doc, updateDoc, serverTimestamp, collection, query, where } from 'firebase/firestore';

function AssignCrewContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const reportId = searchParams.get('reportId');
  const ward = searchParams.get('ward') || 'Madurai Central';
  const { toast } = useToast();
  const db = useFirestore();
  const { user: authUser, isUserLoading: authLoading } = useUser();
  
  const [assignedIds, setAssignedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch real workers from Firestore, ensuring we wait for auth state
  const workersQuery = useMemoFirebase(() => {
    if (!db || authLoading || !authUser) return null;
    return query(collection(db, 'users'), where('primaryRole', '==', 'worker'));
  }, [db, authLoading, authUser]);

  const { data: workers, isLoading: workersLoading } = useCollection(workersQuery);

  const toggleWorker = (id: string) => {
    setAssignedIds(prev => 
      prev.includes(id) ? prev.filter(wId => wId !== id) : [...prev, id]
    );
  };

  const handleGroupSelect = () => {
    if (!workers) return;
    const allIds = workers.map(w => w.id);
    setAssignedIds(allIds);
    toast({
      title: "Group Selected",
      description: "All available workers in this zone have been selected.",
    });
  };

  const handleConfirm = async () => {
    if (!reportId) {
      toast({ variant: "destructive", title: "Error", description: "No report ID found." });
      return;
    }
    if (assignedIds.length === 0) {
      toast({ variant: "destructive", title: "No Workers Selected", description: "Please select at least one worker to dispatch." });
      return;
    }
    setLoading(true);

    try {
      const selectedWorkers = workers?.filter(w => assignedIds.includes(w.id)) || [];
      const workerNames = selectedWorkers.map(w => w.fullName || 'Field Agent');
      
      const reportRef = doc(db, 'reports', reportId);
      await updateDoc(reportRef, {
        status: 'Assigned',
        workerIds: assignedIds,
        workerNames: workerNames,
        workerId: assignedIds[0],
        lastUpdatedAt: serverTimestamp(),
      });

      toast({
        title: "Priority Crew Dispatched",
        description: `SMS & Push notifications sent to: ${workerNames.join(', ')}.`,
      });
      
      router.push('/dashboard/municipality');
    } catch (error) {
      console.error('Dispatch error:', error);
      toast({ variant: "destructive", title: "Failed to dispatch", description: "Permission denied or network error." });
    } finally {
      setLoading(false);
    }
  };

  if (workersLoading || authLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="text-muted-foreground animate-pulse">Scanning ward for active field crew...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card className="md:col-span-2 border-primary/20">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-xl font-headline">Available Ward Workers</CardTitle>
          <Button variant="outline" size="sm" onClick={handleGroupSelect} className="gap-2">
            <Users className="w-4 h-4" /> Select All Active
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {!workers || workers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground italic bg-muted/20 rounded-xl">
              No workers are currently registered or online in this zone.
            </div>
          ) : (
            workers.map((worker) => (
              <div key={worker.id} className={`flex items-center justify-between p-4 border rounded-xl transition-all ${assignedIds.includes(worker.id) ? 'border-primary bg-primary/5 shadow-md' : 'bg-card'}`}>
                <div className="flex items-center gap-4">
                  <Avatar className="w-12 h-12 border-2 border-primary/20">
                    <AvatarImage src={`https://picsum.photos/seed/${worker.id}/100/100`} />
                    <AvatarFallback>{worker.fullName?.[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h4 className="font-bold">{worker.fullName}</h4>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-[10px] uppercase">{worker.subRole || 'Field Worker'}</Badge>
                      <span className="text-[10px] text-muted-foreground font-medium">{worker.credits || 0} XP</span>
                    </div>
                  </div>
                </div>
                <Button 
                  variant={assignedIds.includes(worker.id) ? "default" : "outline"}
                  onClick={() => toggleWorker(worker.id)}
                  className="gap-2"
                >
                  {assignedIds.includes(worker.id) ? "Selected" : <><UserPlus className="w-4 h-4" /> Select</>}
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card className="border-accent/20 bg-accent/5 h-fit sticky top-24">
        <CardHeader>
          <CardTitle className="text-lg font-headline text-accent flex items-center gap-2">
            <Zap className="w-5 h-5" /> Assignment Summary
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex justify-between text-sm">
            <span>Ward Location:</span>
            <span className="font-bold">{ward}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Crew Size:</span>
            <span className="font-bold">{assignedIds.length} {assignedIds.length === 1 ? 'Hero' : 'Heroes'}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Response SLA:</span>
            <span className="font-bold text-green-600">30 Mins</span>
          </div>
          <div className="border-t pt-4">
            <Button 
              className="w-full bg-accent text-white hover:bg-accent/90 shadow-lg h-12 text-lg font-bold" 
              disabled={assignedIds.length === 0 || loading}
              onClick={handleConfirm}
            >
              {loading ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Dispatching...</> : "Confirm Dispatch"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function AssignCrewPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-4 lg:p-8 max-w-4xl space-y-8">
        <header className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/municipality"><ArrowLeft className="w-5 h-5" /></Link>
          </Button>
          <div className="space-y-1">
            <h1 className="text-4xl font-headline font-bold text-secondary">Assign Priority Crew</h1>
            <p className="text-muted-foreground font-medium italic">Deploying elite field agents to resolve citizen hotspots.</p>
          </div>
        </header>

        <Suspense fallback={<div className="flex justify-center py-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>}>
          <AssignCrewContent />
        </Suspense>
      </main>
    </div>
  );
}