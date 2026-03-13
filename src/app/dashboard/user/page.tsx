"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, History, Camera, Award, Leaf, Trophy, X, Loader2 } from 'lucide-react';
import Navbar from '@/components/navigation/Navbar';
import MakkalKuralFeed from '@/components/feed/MakkalKuralFeed';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, increment } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { classifyWasteImage } from '@/ai/flows/ai-waste-image-classification-flow';
import { reverseGeocode } from '@/lib/location';
import Image from 'next/image';
import Link from 'next/link';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const db = useFirestore();
  const { toast } = useToast();

  const [isReporting, setIsReporting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState({ location: '' });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      toast({ title: "Scanning GPS...", description: "Connecting to satellites for precise ward data." });
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          try {
            const address = await reverseGeocode(lat, lon);
            setReportData(prev => ({ ...prev, location: address }));
            toast({ title: "Coordinates Locked", description: `Location identified: ${address}` });
          } catch (e) {
            setReportData(prev => ({ ...prev, location: `Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}` }));
            toast({ title: "Coordinates Locked", description: "Fallback coordinates used." });
          }
        },
        () => {
          toast({ variant: "destructive", title: "GPS Error", description: "Please enable location services." });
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

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !imagePreview) return;
    setLoading(true);

    try {
      // AI analysis happens during submission
      const aiResult = await classifyWasteImage({ afterImageDataUri: imagePreview });

      // Save report with AI metadata (isWetWaste triggers worker bonus later)
      await addDoc(collection(db, 'reports'), {
        reporterId: user.uid,
        reporterName: user.displayName,
        location: reportData.location,
        wasteTypeBadge: aiResult.wasteType,
        isWetWaste: aiResult.isWetWaste || false,
        isRiverSide: aiResult.isRiverSide || false,
        status: 'Reported',
        timestamp: serverTimestamp(),
        pointsAwarded: 10,
        aiDescription: aiResult.description || '',
        workerCredit: aiResult.creditPoints || 10,
        beforeImageUrl: imagePreview,
        createdAt: new Date().toISOString()
      });

      // Citizen gets points for reporting
      await updateDoc(doc(db, 'users', user.uid), {
        points: increment(10)
      });

      setSuccess(true);
      setTimeout(() => {
        setIsReporting(false);
        setSuccess(false);
        setImagePreview(null);
        setReportData({ location: '' });
      }, 3000);

      toast({
        title: "Hotspot Reported",
        description: aiResult.wasteType === 'pending_review'
          ? `Report submitted for manual review. You earned 10 points! ${aiResult.description || ''}`
          : `AI: ${aiResult.description || aiResult.wasteType}. Worker credit: ${aiResult.creditPoints || 10} points. You earned 10 points!`
      });
    } catch (error) {
      console.error('Submission failed:', error);
      toast({ variant: "destructive", title: "Submission Failed", description: "Unable to submit report. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-4 lg:p-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-4xl font-headline font-bold text-secondary italic">
              {t('dashboard.welcome')}, {user?.displayName}
            </h1>
            <p className="text-muted-foreground italic font-medium">Helping Madurai stay clean, one report at a time.</p>
          </div>

          <Dialog open={isReporting} onOpenChange={setIsReporting}>
            <DialogTrigger asChild>
              <Button className="bg-accent text-white gap-2 shadow-lg h-14 px-8 text-lg font-bold hover:scale-105 transition-transform">
                <Camera className="w-6 h-6" /> Report Waste Hotspot
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              {success ? (
                <div className="flex flex-col items-center justify-center p-12 space-y-4">
                  <Leaf className="w-20 h-20 text-green-500 animate-bounce" />
                  <h2 className="text-3xl font-bold text-secondary font-headline">THANK YOU!</h2>
                  <p className="text-sm text-muted-foreground text-center italic">"Namma Madurai, Clean Madurai."</p>
                </div>
              ) : (
                <>
                  <DialogHeader>
                    <DialogTitle className="text-2xl font-headline text-secondary">Create New Report</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleReportSubmit} className="space-y-6">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Exact Location</Label>
                        <Button type="button" variant="link" size="sm" onClick={detectLocation} className="text-accent h-auto p-0 font-bold">
                          <MapPin className="w-3 h-3 mr-1" /> Detect precision
                        </Button>
                      </div>
                      <Input
                        placeholder="Auto-detected GPS or landmark..."
                        value={reportData.location}
                        onChange={e => setReportData({ ...reportData, location: e.target.value })}
                        required
                        className="h-12 border-primary/20"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Photo Evidence</Label>
                      <div className="relative group">
                        {imagePreview ? (
                          <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-primary shadow-xl">
                            <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                            <Button type="button" variant="destructive" size="icon" className="absolute top-2 right-2 rounded-full shadow-lg" onClick={() => setImagePreview(null)}>
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <div
                            className="border-2 border-dashed border-primary/30 rounded-2xl p-12 flex flex-col items-center gap-3 cursor-pointer hover:bg-primary/5 transition-all bg-muted/20"
                            onClick={() => document.getElementById('file-upload')?.click()}
                          >
                            <Camera className="w-10 h-10 text-muted-foreground" />
                            <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Tap to Upload Photo</span>
                          </div>
                        )}
                        <input type="file" className="hidden" id="file-upload" accept="image/*" onChange={handleFileChange} />
                      </div>
                    </div>

                    <Button type="submit" className="w-full bg-secondary text-white font-bold h-14 text-lg uppercase tracking-widest shadow-xl" disabled={loading || !imagePreview}>
                      {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-3" /> AI Analyzing...</> : "Submit to City Feed"}
                    </Button>
                  </form>
                </>
              )}
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-secondary text-white border-none shadow-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold flex items-center gap-2 opacity-80 uppercase tracking-widest">
                <Award className="w-4 h-4" /> Total Points
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-5xl font-bold font-headline">{user?.points || 0} 🌟</div>
              <p className="text-[10px] text-white/60 mt-4 italic font-medium uppercase tracking-widest">Redeem for property tax rebates</p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-card shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-widest">
                <History className="w-4 h-4 text-accent" /> Engagement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-secondary font-headline">Citizen Hero</div>
              <Progress value={80} className="h-3 mt-6 bg-secondary/10" />
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-card shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-widest">
                <Trophy className="w-4 h-4 text-accent" /> City Ranking
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <span className="text-lg font-bold text-secondary">Eco-Guardian</span>
                <Badge className="bg-primary text-secondary-foreground font-bold px-3 py-1">Level 2</Badge>
              </div>
              <p className="text-[10px] text-muted-foreground font-bold italic uppercase tracking-widest">Top 5% of Ward Contributors</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 pt-6">
          <div className="flex flex-col sm:flex-row items-center justify-between border-b pb-4 gap-4">
            <h2 className="text-3xl font-headline font-bold text-secondary flex items-center gap-3">
              🏙️ Makkal Kural Live
            </h2>
            <Button variant="link" className="text-accent font-bold h-auto p-0" asChild>
              <Link href="/feed">Full Transparency Feed</Link>
            </Button>
          </div>
          <MakkalKuralFeed />
        </div>
      </main>
    </div>
  );
}
