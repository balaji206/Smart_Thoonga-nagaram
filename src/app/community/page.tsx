"use client";

import { useState } from 'react';
import Navbar from '@/components/navigation/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, Heart, MessageCircle, Trophy, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/lib/language-context';

const topHeroes = [
  { name: 'Muthu P.', points: 1250, avatar: 'https://picsum.photos/seed/hero1/100/100' },
  { name: 'Selvi R.', points: 1100, avatar: 'https://picsum.photos/seed/hero2/100/100' },
  { name: 'Karthik S.', points: 950, avatar: 'https://picsum.photos/seed/hero3/100/100' },
];

const initialDiscussions = [
  { id: '1', title: 'Best way to segregate kitchen waste?', replies: 24, author: 'Ganesh_32' },
  { id: '2', title: 'Organizing a clean-up at Anna Nagar park', replies: 12, author: 'Park_Warriors' },
  { id: '3', title: 'How to use eco-credits at local stores?', replies: 45, author: 'Shop_Smart' },
];

export default function CommunityPage() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [discussions, setDiscussions] = useState(initialDiscussions);
  const [newTopic, setNewTopic] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreateDiscussion = () => {
    if (!newTopic.trim()) return;
    const newDisc = {
      id: Date.now().toString(),
      title: newTopic,
      replies: 0,
      author: 'Me',
    };
    setDiscussions([newDisc, ...discussions]);
    setNewTopic('');
    setIsDialogOpen(false);
    toast({
      title: "Discussion Created",
      description: "Your topic is now live for the community.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-4 lg:p-8 space-y-12">
        <header className="text-center max-w-2xl mx-auto space-y-4">
          <h1 className="text-4xl font-headline font-bold text-secondary">{t('community.title')}</h1>
          <p className="text-muted-foreground">{t('community.desc')}</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-secondary">
                  <Users className="w-6 h-6" /> {t('community.discussions')}
                </CardTitle>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-secondary text-white gap-2">
                      <Plus className="w-4 h-4" /> {t('community.newTopic')}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Topic</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="topic">Topic Title</Label>
                        <Input 
                          id="topic" 
                          placeholder="What would you like to discuss?" 
                          value={newTopic}
                          onChange={(e) => setNewTopic(e.target.value)}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsDialogOpen(false)}>{t('common.cancel')}</Button>
                      <Button className="bg-secondary text-white" onClick={handleCreateDiscussion}>Create</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent className="space-y-4">
                {discussions.map((topic) => (
                  <div key={topic.id} className="p-4 bg-white rounded-xl border border-primary/20 flex items-center justify-between hover:border-accent transition-colors">
                    <Link href={`/community/${topic.id}`} className="flex-1">
                      <h4 className="font-bold text-secondary hover:text-accent transition-colors">{topic.title}</h4>
                      <p className="text-xs text-muted-foreground">Started by @{topic.author}</p>
                    </Link>
                    <div className="flex items-center gap-6 ml-4">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MessageCircle className="w-4 h-4" />
                        <span className="text-sm">{topic.replies}</span>
                      </div>
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/community/${topic.id}`}>Join</Link>
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-secondary">
                  <Trophy className="w-6 h-6 text-primary" /> {t('community.leaderboard')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {topHeroes.map((hero, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-lg text-muted-foreground">{i + 1}.</span>
                      <div className="relative w-10 h-10">
                        <Image src={hero.avatar} alt={hero.name} fill className="rounded-full border-2 border-primary" />
                      </div>
                      <span className="font-bold">{hero.name}</span>
                    </div>
                    <span className="text-accent font-bold">{hero.points} pts</span>
                  </div>
                ))}
                <Button variant="outline" className="w-full" asChild>
                  <Link href="/community/leaderboard">{t('community.viewAll')}</Link>
                </Button>
              </CardContent>
            </Card>

            <section className="bg-accent/10 p-6 rounded-2xl border border-accent/20 text-center space-y-4">
              <Heart className="w-10 h-10 text-accent mx-auto" />
              <h2 className="text-xl font-headline font-bold text-secondary">{t('community.ambassador')}</h2>
              <p className="text-xs text-muted-foreground">
                {t('community.ambassadorDesc')}
              </p>
              <Button className="bg-accent text-white w-full">{t('community.apply')}</Button>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
