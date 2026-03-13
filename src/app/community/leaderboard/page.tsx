"use client";

import Navbar from '@/components/navigation/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trophy, ArrowLeft, Award, Medal } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const allHeroes = [
  { id: 1, name: 'Muthu P.', points: 1250, reports: 45, level: 'Guardian' },
  { id: 2, name: 'Selvi R.', points: 1100, reports: 38, level: 'Guardian' },
  { id: 3, name: 'Karthik S.', points: 950, reports: 32, level: 'Elite' },
  { id: 4, name: 'Ganesh M.', points: 820, reports: 28, level: 'Elite' },
  { id: 5, name: 'Anbu V.', points: 750, reports: 25, level: 'Hero' },
  { id: 6, name: 'Meena K.', points: 680, reports: 22, level: 'Hero' },
  { id: 7, name: 'Velu S.', points: 610, reports: 20, level: 'Citizen' },
  { id: 8, name: 'Priya T.', points: 550, reports: 18, level: 'Citizen' },
];

export default function LeaderboardPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-4 lg:p-8 space-y-6">
        <header className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/community"><ArrowLeft className="w-5 h-5" /></Link>
          </Button>
          <h1 className="text-3xl font-headline font-bold text-secondary flex items-center gap-2">
            <Trophy className="w-8 h-8 text-primary" /> Full Leaderboard
          </h1>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {allHeroes.slice(0, 3).map((hero, i) => (
            <Card key={hero.id} className={`border-2 ${i === 0 ? 'border-primary bg-primary/5 scale-105' : 'border-primary/20'}`}>
              <CardContent className="pt-6 text-center space-y-4">
                <div className="relative w-24 h-24 mx-auto">
                  <Image src={`https://picsum.photos/seed/hero${hero.id}/200/200`} alt={hero.name} fill className="rounded-full border-4 border-white shadow-lg" />
                  <div className="absolute -bottom-2 -right-2 bg-primary text-secondary w-8 h-8 rounded-full flex items-center justify-center font-bold">
                    {i === 0 ? <Trophy className="w-4 h-4" /> : i + 1}
                  </div>
                </div>
                <div>
                  <h3 className="font-bold text-xl">{hero.name}</h3>
                  <p className="text-sm text-accent font-medium">{hero.level}</p>
                </div>
                <div className="text-3xl font-bold text-secondary">{hero.points} <span className="text-sm font-normal text-muted-foreground">pts</span></div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle>Global Rankings</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16 text-center">Rank</TableHead>
                  <TableHead>Hero</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Reports</TableHead>
                  <TableHead className="text-right">Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allHeroes.map((hero, i) => (
                  <TableRow key={hero.id}>
                    <TableCell className="text-center font-bold">
                      {i < 3 ? <Medal className={`w-5 h-5 mx-auto ${i === 0 ? 'text-primary' : i === 1 ? 'text-slate-400' : 'text-amber-600'}`} /> : i + 1}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={`https://picsum.photos/seed/hero${hero.id}/100/100`} />
                          <AvatarFallback>{hero.name[0]}</AvatarFallback>
                        </Avatar>
                        <span className="font-bold">{hero.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-1 bg-secondary/10 text-secondary rounded-full font-medium">
                        {hero.level}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">{hero.reports}</TableCell>
                    <TableCell className="text-right font-bold text-accent">{hero.points}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}