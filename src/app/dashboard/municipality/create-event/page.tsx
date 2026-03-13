
"use client";

import Navbar from '@/components/navigation/Navbar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MapPin, ArrowLeft, Calendar as CalendarIcon, Save } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function CreateEventPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Event Scheduled",
        description: "The cleaning event has been posted to the public feed.",
      });
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-4 lg:p-8 max-w-2xl">
        <header className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/municipality"><ArrowLeft className="w-5 h-5" /></Link>
          </Button>
          <h1 className="text-3xl font-headline font-bold text-secondary">Schedule Cleaning Event</h1>
        </header>

        <Card className="border-primary/30 shadow-xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-accent" /> Event Details
            </CardTitle>
            <CardDescription>Plan a community cleaning drive or major municipal sanitation task.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">Event Title</Label>
                <Input id="title" placeholder="e.g. Vaigai River Bank Sunday Clean-up" required />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input id="time" type="time" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="area">Location / Ward</Label>
                <Select defaultValue="32">
                  <SelectTrigger>
                    <SelectValue placeholder="Select Ward" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="32">Ward 32 (Simmakkal)</SelectItem>
                    <SelectItem value="15">Ward 15 (Anna Nagar)</SelectItem>
                    <SelectItem value="04">Ward 04 (Mattuthavani)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="desc">Description & Instructions</Label>
                <Textarea id="desc" placeholder="Details about tools needed, meeting point, and safety gear..." className="h-32" />
              </div>

              <div className="flex gap-4 pt-4">
                <Button variant="outline" className="flex-1" type="button" asChild>
                  <Link href="/dashboard/municipality">Cancel</Link>
                </Button>
                <Button className="flex-[2] bg-secondary text-white gap-2" disabled={loading}>
                  <Save className="w-4 h-4" /> {loading ? "Scheduling..." : "Create Event"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
