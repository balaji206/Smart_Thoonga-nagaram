"use client";

import Navbar from '@/components/navigation/Navbar';
import MakkalKuralFeed from '@/components/feed/MakkalKuralFeed';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Search, Filter, MapPin } from 'lucide-react';
import { useLanguage } from '@/lib/language-context';

export default function PublicFeedPage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto p-4 lg:p-8 space-y-8">
        <header className="space-y-4 text-center max-w-2xl mx-auto">
          <h1 className="text-4xl font-headline font-bold text-secondary">{t('feed.title')}</h1>
          <p className="text-muted-foreground">
            {t('feed.desc')}
          </p>
        </header>

        {/* Search and Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 max-w-4xl mx-auto bg-card p-4 rounded-xl border border-primary/20 shadow-sm">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder={t('feed.search')} className="pl-10" />
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
              <Filter className="w-4 h-4" /> {t('feed.filter')}
            </Button>
            <Button className="bg-secondary text-white gap-2">
              <MapPin className="w-4 h-4" /> {t('feed.nearMe')}
            </Button>
          </div>
        </div>

        <div className="max-w-4xl mx-auto">
          <MakkalKuralFeed />
        </div>
      </main>
    </div>
  );
}
