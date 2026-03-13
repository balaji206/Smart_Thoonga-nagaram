"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trophy, Star, Clock, Hammer, Flame, MapPin, Camera, X, AlertCircle, Loader2 } from 'lucide-react';
import Navbar from '@/components/navigation/Navbar';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, updateDoc, increment, query, collection, where, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { classifyWasteImage } from '@/ai/flows/ai-waste-image-classification-flow';
import { reverseGeocode } from '@/lib/location';
import Image from 'next/image';
import Link from 'next/link';

interface AssignedTask {
  id: string;
  location: string;
  workerIds: string[];
  status: string;
  isWetWaste?: boolean;
  wasteTypeBadge?: string;
}

export default function WorkerDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const db = useFirestore();

  const [isVerifying, setIsVerifying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTask, setSelectedTask] = useState<AssignedTask | null>(null);
  const [verifyData, setVerifyData] = useState({ location: '' });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const assignmentsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(db, 'reports'),
      where('workerIds', 'array-contains', user.uid),
      where('status', '==', 'Assigned')
    );
  }, [db, user]);

  const { data: myTasks, isLoading: tasksLoading } = useCollection<AssignedTask>(assignmentsQuery);

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      toast({ title: "Scanning GPS...", description: "Connecting to satellites..." });
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          try {
            const address = await reverseGeocode(lat, lon);
            setVerifyData(prev => ({ ...prev, location: address }));
            toast({ title: "Area Identified", description: address });
          } catch (e) {
            setVerifyData(prev => ({ ...prev, location: `GPS: ${lat.toFixed(6)}, ${lon.toFixed(6)}` }));
            toast({ title: "Precision coordinates locked." });
          }
        },
        () => {
          toast({ variant: "destructive", title: "GPS Error", description: "Enable location services for high-accuracy verification." });
        },
        { enableHighAccuracy: true }
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleVerifyCompletion = async () => {
    if (!user || !selectedTask || !imagePreview) {
      toast({ variant: "destructive", title: "Missing Image", description: "Please upload an image before verifying." });
      return;
    }
    setLoading(true);

    try {
      // 1. Send the image to AI for verification
      const aiResult = await classifyWasteImage({ afterImageDataUri: imagePreview });

      // If AI detects the image still has waste or is not 'clean', prevent approval.
      // E.g. anything other than a clean state (we'll check reasoning or wasteType)
      // Since our schema only has waste types, we can assume 'mixed', 'wet', 'dry', 'hazardous', 'river_side' means it's still dirty.
      if (aiResult.wasteType === 'pending_review') {
        toast({
          variant: "destructive",
          title: "AI Offline ⚠️",
          description: "Our image verification AI is currently overloaded. Please try verifying again in a moment."
        });
        setLoading(false);
        return;
      }

      if (aiResult.wasteType !== 'clean') {
        // The model found waste (or the image is identical to before-image and still contains waste).
        toast({
          variant: "destructive",
          title: "Verification Failed ❌",
          description: `The AI detected that the area is not fully clean. Waste detected: ${aiResult.wasteType}. Reasoning: ${aiResult.reasoning}`
        });
        setLoading(false);
        return; // STOP execution, do not resolve the task
      }

      // Logic for AI-detected wet waste bonus
      let finalCredits = 50; // Base payout
      if (selectedTask.isWetWaste) {
        finalCredits += 5; // AI-identified Wet Waste Bonus
      }

      const reportRef = doc(db, 'reports', selectedTask.id);
      await updateDoc(reportRef, {
        status: 'Resolved',
        afterImageUrl: imagePreview,
        resolutionTimestamp: serverTimestamp(),
        creditsAwarded: finalCredits,
        workerId: user.uid,
        aiVerificationNotes: aiResult.reasoning || 'Verified clean by AI.'
      });

      // Update worker's credit total in their user document
      await updateDoc(doc(db, 'users', user.uid), {
        credits: increment(finalCredits)
      });

      toast({
        title: "Task Resolved! ✅",
        description: `Earned ${finalCredits} Credits. ${selectedTask.isWetWaste ? '(Includes +5 Wet Waste Bonus)' : ''}`
      });

      setIsVerifying(false);
      setImagePreview(null);
      setSelectedTask(null);
    } catch (error) {
      console.error('Verification failed:', error);
      toast({ variant: "destructive", title: "Verification Error", description: "Unable to reach AI verification service." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-4 lg:p-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-secondary shadow-lg">
              <Hammer className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-headline font-bold text-secondary italic">Vanakkam, {user?.displayName}</h1>
              <p className="text-muted-foreground flex items-center gap-2">
                <Flame className="w-4 h-4 text-accent" /> Keeping Madurai clean & smart.
              </p>
            </div>
          </div>
          <Button variant="outline" className="border-secondary text-secondary font-bold h-12 px-6" asChild>
            <Link href="/feed">View City Feed</Link>
          </Button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-secondary text-white border-none shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-widest opacity-80">Earned Credits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{user?.credits || 0} 🌟</div>
              <p className="text-[10px] text-white/60 mt-2 font-medium uppercase tracking-widest">Redeem for local rewards</p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-card shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Efficiency Rating</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-3xl font-bold text-secondary">
                <Star className="w-6 h-6 text-primary fill-primary" /> 4.9 / 5.0
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-card shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Rank Progress</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-secondary">Vaigai Veeran LVL 4</span>
                <Badge className="bg-primary text-secondary font-bold">PRO</Badge>
              </div>
              <Progress value={65} className="h-2" />
            </CardContent>
          </Card>
        </div>

        <Card className="border-primary/20 bg-card shadow-lg">
          <CardHeader>
            <CardTitle className="font-headline text-secondary flex items-center gap-2 text-xl">
              <Clock className="w-5 h-5 text-accent" /> Live Assignments
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {tasksLoading ? (
              <div className="flex flex-col items-center py-12 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Syncing with HQ...</p>
              </div>
            ) : !myTasks || myTasks.length === 0 ? (
              <div className="text-center p-16 border-2 border-dashed rounded-3xl bg-muted/20">
                <AlertCircle className="w-10 h-10 text-muted-foreground mx-auto" />
                <p className="text-muted-foreground italic font-medium mt-4">All clear! No pending assignments for your crew.</p>
              </div>
            ) : (
              myTasks.map((task) => (
                <div key={task.id} className="p-6 rounded-2xl border-2 border-dashed border-accent/30 bg-accent/5 space-y-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="destructive" className="font-bold">URGENT DISPATCH</Badge>
                        {task.isWetWaste && (
                          <Badge className="bg-green-600 text-white font-bold animate-pulse">+5 WET WASTE BONUS</Badge>
                        )}
                      </div>
                      <h3 className="text-2xl font-bold text-secondary">{task.location}</h3>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">{task.wasteTypeBadge || 'Waste'} Detection</p>
                    </div>
                  </div>

                  <Dialog open={isVerifying && selectedTask?.id === task.id} onOpenChange={(open) => {
                    setIsVerifying(open);
                    if (!open) {
                      setSelectedTask(null);
                      setImagePreview(null);
                      setVerifyData({ location: '' });
                    }
                  }}>
                    <DialogTrigger asChild>
                      <Button className="w-full bg-accent text-white font-bold h-14 shadow-xl text-lg uppercase tracking-widest" onClick={() => setSelectedTask(task)}>
                        Verify Completion
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle className="font-headline text-2xl text-secondary">Confirm Restoration</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6 pt-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="font-bold uppercase text-[10px] text-muted-foreground tracking-widest">Arrival Verification</Label>
                            <Button type="button" variant="link" size="sm" onClick={detectLocation} className="text-accent h-auto p-0 font-bold">
                              <MapPin className="w-3 h-3 mr-1" /> Detect precision
                            </Button>
                          </div>
                          <Input value={verifyData.location} readOnly className="bg-muted h-12" placeholder="Scan GPS for lock..." />
                        </div>

                        <div className="space-y-2">
                          <Label className="font-bold uppercase text-[10px] text-muted-foreground tracking-widest">Clean Site Photo</Label>
                          <div className="relative group">
                            {imagePreview ? (
                              <div className="relative aspect-video rounded-xl overflow-hidden border-2 border-primary shadow-lg">
                                <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                                <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 h-8 w-8 rounded-full shadow-xl" onClick={() => setImagePreview(null)}>
                                  <X className="w-4 h-4" />
                                </Button>
                              </div>
                            ) : (
                              <div
                                className="border-2 border-dashed border-primary/30 rounded-xl p-12 flex flex-col items-center gap-2 cursor-pointer hover:bg-primary/5 transition-colors bg-muted/10"
                                onClick={() => document.getElementById('verify-upload')?.click()}
                              >
                                <Camera className="w-10 h-10 text-muted-foreground" />
                                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Upload After Photo</span>
                              </div>
                            )}
                            <input type="file" id="verify-upload" className="hidden" accept="image/*" onChange={handleFileChange} />
                          </div>
                        </div>

                        <div className="bg-primary/10 p-4 rounded-xl border border-primary/20 space-y-2 text-sm">
                          <div className="flex justify-between font-medium"><span>Base Credits:</span><span className="font-bold">50</span></div>
                          {selectedTask?.isWetWaste && (
                            <div className="flex justify-between font-bold text-green-700"><span>Wet Waste Bonus:</span><span>+5</span></div>
                          )}
                          <div className="border-t border-primary/20 pt-2 mt-2 flex justify-between font-bold text-secondary text-lg">
                            <span>Total Expected:</span>
                            <span>{50 + (selectedTask?.isWetWaste ? 5 : 0)} 🌟</span>
                          </div>
                        </div>

                        <Button className="w-full bg-secondary text-white font-bold h-14 text-lg uppercase tracking-widest shadow-2xl" onClick={handleVerifyCompletion} disabled={loading || !imagePreview}>
                          {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-3" /> Submitting...</> : "Verify & Claim Reward"}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
