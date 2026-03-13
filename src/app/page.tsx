
"use client";

import Navbar from '@/components/navigation/Navbar';
import MakkalKuralFeed from '@/components/feed/MakkalKuralFeed';
import { Button } from '@/components/ui/button';
import { MapPin, Shield, Zap, Sparkles, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';
import { useAuth } from '@/lib/auth-context';
import Link from 'next/link';
import Image from 'next/image';
import bg from './../../bg.jpeg';

export default function Home() {
  const { t } = useLanguage();
  const { user } = useAuth();

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-[95vh] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <Image 
              src={bg}
              alt="Madurai Background" 
              fill 
              priority
              className="object-cover brightness-40"
              quality={100}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/40 to-background" />
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-12">
              <div className="inline-flex items-center gap-3 bg-primary/10 backdrop-blur-2xl px-8 py-3 rounded-full border border-primary/30 animate-in fade-in slide-in-from-top-4 duration-1000">
                <Sparkles className="w-5 h-5 text-primary" />
                <span className="text-xs font-bold uppercase tracking-[0.5em] text-primary">{t('hero.tagline')}</span>
              </div>
              
              <h1 className="text-7xl md:text-9xl font-headline font-bold leading-none drop-shadow-2xl text-white">
                {t('hero.title')} <br />
                <span className="text-primary italic">{t('hero.subtitle')}</span>
              </h1>
              
              <p className="text-xl md:text-2xl text-white/80 leading-relaxed max-w-2xl mx-auto font-medium">
                {t('hero.desc')}
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 pt-8">
                <Button size="lg" className="bg-primary text-background hover:bg-primary/90 gap-4 h-16 px-12 text-xl font-bold shadow-[0_0_30px_rgba(255,215,0,0.3)] transition-all hover:scale-105 rounded-2xl" asChild>
                  <Link href={user ? `/dashboard/${user.primaryRole}` : "/signup"}>
                    <MapPin className="w-6 h-6" /> {t('hero.report')}
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="border-primary/50 text-primary hover:bg-primary/10 h-16 px-12 text-xl font-bold rounded-2xl" asChild>
                  <Link href="/feed">{t('hero.viewFeed')}</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-24 bg-card border-y border-white/5">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="p-10 rounded-[2rem] bg-background/40 border border-white/5 shadow-2xl hover:border-primary/20 transition-all duration-500 group">
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-8 group-hover:bg-primary group-hover:text-background transition-all">
                  <Zap className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-headline font-bold mb-4 text-white">Live Operations</h3>
                <p className="text-muted-foreground leading-relaxed">Real-time tracking of every waste report. Total transparency from dispatch to resolution.</p>
              </div>
              <div className="p-10 rounded-[2rem] bg-background/40 border border-white/5 shadow-2xl hover:border-secondary/20 transition-all duration-500 group">
                <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary mb-8 group-hover:bg-secondary group-hover:text-white transition-all">
                  <Shield className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-headline font-bold mb-4 text-white">AI Analysis</h3>
                <p className="text-muted-foreground leading-relaxed">Genkit AI identifies waste types and triggers bonuses for wet waste clean-up efforts.</p>
              </div>
              <div className="p-10 rounded-[2rem] bg-background/40 border border-white/5 shadow-2xl hover:border-accent/20 transition-all duration-500 group">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center text-accent mb-8 group-hover:bg-accent group-hover:text-white transition-all">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-headline font-bold mb-4 text-white">Elite Rewards</h3>
                <p className="text-muted-foreground leading-relaxed">Earn Vaigai Credits and level up your ranking to get municipal recognition and tax rebates.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="py-24 container mx-auto px-4">
          <header className="text-center space-y-4 mb-16">
            <h2 className="text-5xl font-headline font-bold text-white tracking-tight">Madurai Makkal Kural</h2>
            <p className="text-muted-foreground text-lg">Live feed of citizen action and city response.</p>
          </header>
          <MakkalKuralFeed />
          <div className="flex justify-center mt-12">
            <Button variant="ghost" className="text-primary gap-4 font-bold text-lg hover:bg-primary/5 group" asChild>
              <Link href="/feed">
                Explore Full City Feed <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="bg-card text-card-foreground py-20 border-t border-white/5">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-10 flex flex-col items-center">
             <span className="font-headline text-4xl font-bold tracking-tight text-white">Smart Thoonga Nagaram</span>
          </div>
          <p className="text-muted-foreground max-w-xl mx-auto mb-12 font-medium">
            Official Digital Governance initiative by the Madurai City Corporation.
          </p>
          <div className="text-[10px] text-muted-foreground/40 font-bold tracking-[0.3em] uppercase">
            © {new Date().getFullYear()} MADURAI CITY CORPORATION. SMART CITY MISSION.
          </div>
        </div>
      </footer>
    </div>
  );
}
