"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Store, ShoppingBag, Trash2, Award, ArrowRight, Bell, User, Camera, X, MapPin } from 'lucide-react';
import Navbar from '@/components/navigation/Navbar';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { reverseGeocode } from '@/lib/location';
import Image from 'next/image';

export default function ShopkeeperDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();
  const db = useFirestore();

  const [isRequesting, setIsRequesting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bulkData, setBulkData] = useState({ description: '', area: '' });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      toast({ title: t('common.location'), description: "Scanning for precise location..." });
      navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        try {
          const address = await reverseGeocode(lat, lon);
          setBulkData(prev => ({ ...prev, area: address }));
          toast({ title: t('common.location'), description: `Location locked: ${address}` });
        } catch (error) {
          setBulkData(prev => ({ ...prev, area: `Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}` }));
          toast({ title: t('common.location'), description: "Using raw coordinates." });
        }
      }, null, { enableHighAccuracy: true });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBulkRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    try {
      await addDoc(collection(db, 'reports'), {
        reporterId: user.uid,
        reporterName: user.shopName || user.displayName,
        location: bulkData.area,
        wasteTypeBadge: 'Bulk Request',
        status: 'Reported',
        timestamp: serverTimestamp(),
        isBulk: true,
        description: bulkData.description,
        beforeImageUrl: imagePreview || 'https://picsum.photos/seed/bulk1/400/300',
        createdAt: new Date().toISOString()
      });

      setIsRequesting(false);
      setImagePreview(null);
      setBulkData({ description: '', area: '' });
      toast({ title: "Bulk Request Sent!", description: "Municipality has been notified for pickup." });
    } catch (error) {
      toast({ variant: "destructive", title: "Failed to send request." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="container mx-auto p-4 lg:p-8 space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-accent rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Store className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-headline font-bold text-secondary">
                {user?.shopName || t('dashboard.shop_name')}
              </h1>
              <p className="text-muted-foreground flex items-center gap-2">
                <User className="w-4 h-4" /> {t('dashboard.owner')}: <span className="font-bold">{user?.displayName}</span>
              </p>
            </div>
          </div>

          <Dialog open={isRequesting} onOpenChange={setIsRequesting}>
            <DialogTrigger asChild>
              <Button className="bg-secondary text-white gap-2 shadow-lg h-12 px-6 font-bold uppercase tracking-widest">
                <Trash2 className="w-5 h-5" /> {t('dashboard.bulk_pickup')}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="text-secondary font-headline text-xl">{t('dashboard.bulk_pickup')}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleBulkRequest} className="space-y-4">
                <div className="space-y-2">
                  <Label className="font-bold uppercase text-[10px] text-muted-foreground tracking-widest">Waste Description</Label>
                  <Input
                    placeholder="e.g. Cardboard boxes, old furniture"
                    value={bulkData.description}
                    onChange={e => setBulkData({ ...bulkData, description: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="font-bold uppercase text-[10px] text-muted-foreground tracking-widest">Pickup Area (Ward)</Label>
                    <Button type="button" variant="link" size="sm" onClick={detectLocation} className="text-accent h-auto p-0 flex items-center gap-1 font-bold">
                      <MapPin className="w-3 h-3" /> {t('common.detect')}
                    </Button>
                  </div>
                  <Input
                    placeholder="Ward 32, Rear Entrance"
                    value={bulkData.area}
                    onChange={e => setBulkData({ ...bulkData, area: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label className="font-bold uppercase text-[10px] text-muted-foreground tracking-widest">{t('common.upload')}</Label>
                  <div className="relative group">
                    {imagePreview ? (
                      <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-primary">
                        <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 h-8 w-8 rounded-full shadow-lg"
                          onClick={() => setImagePreview(null)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        className="border-2 border-dashed border-primary/30 rounded-lg p-6 flex flex-col items-center gap-2 cursor-pointer hover:bg-muted transition-colors bg-muted/5"
                        onClick={() => document.getElementById('bulk-upload')?.click()}
                      >
                        <Camera className="w-8 h-8 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground font-bold uppercase tracking-widest">{t('common.upload')}</span>
                      </div>
                    )}
                    <input
                      type="file"
                      id="bulk-upload"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileChange}
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full bg-secondary text-white font-bold h-12 uppercase tracking-widest shadow-xl" disabled={loading}>
                  {loading ? "Processing..." : "Send Request"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold flex items-center gap-2 text-secondary uppercase tracking-widest">
                <Bell className="w-4 h-4 text-accent animate-pulse" /> AI Reminder
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm italic font-medium">"Had you cleaned your {user?.shopType || 'shop'} today? Waste levels in Ward 32 are high."</p>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold flex items-center gap-2 text-secondary uppercase tracking-widest">
                <ShoppingBag className="w-4 h-4" /> Eco-Credits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-secondary font-headline">{user?.credits || 0} 🌟</div>
              <p className="text-xs text-muted-foreground mt-2 font-medium uppercase tracking-widest">Redeem for tax rebates</p>
            </CardContent>
          </Card>

          <Card className="border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold flex items-center gap-2 text-muted-foreground uppercase tracking-widest">
                <Award className="w-4 h-4 text-accent" /> Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Badge className="bg-accent text-white py-1 px-3 font-bold">Gold Tier Partner</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-primary/20 shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline text-secondary flex items-center justify-between">
                Waste Management Guidelines
                <Button variant="link" className="text-accent h-auto p-0 font-bold">View All <ArrowRight className="w-3 h-3 ml-1" /></Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border rounded-xl bg-card hover:border-primary transition-colors cursor-pointer group">
                <h4 className="font-bold text-sm group-hover:text-primary transition-colors">Dry Waste Protocol</h4>
                <p className="text-xs text-muted-foreground font-medium">Bundling cardboard and plastic for Friday pickups.</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-primary/20 shadow-lg">
            <CardHeader>
              <CardTitle className="font-headline text-secondary">Recent Pick-ups</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { date: 'Oct 24', type: 'Recyclables', status: 'Verified' },
                  { date: 'Oct 22', type: 'Organic', status: 'Verified' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl text-sm border border-transparent hover:border-primary/20 transition-all">
                    <div>
                      <p className="font-bold text-secondary">{item.type}</p>
                      <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">{item.date}</p>
                    </div>
                    <Badge variant="secondary" className="text-[10px] font-bold">
                      {item.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}