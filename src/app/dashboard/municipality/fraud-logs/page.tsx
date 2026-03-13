
"use client";

import Navbar from '@/components/navigation/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ShieldAlert, ArrowLeft, Eye, X, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';

const initialFraudLogs = [
  { id: 'F001', type: 'Old Photo Reuse', area: 'Simmakkal', worker: 'Worker_32', confidence: '98%', status: 'Flagged', image: 'https://picsum.photos/seed/fraud1/400/300' },
  { id: 'F002', type: 'GPS Mismatch', area: 'Anna Nagar', worker: 'Worker_15', confidence: '85%', status: 'Under Review', image: 'https://picsum.photos/seed/fraud2/400/300' },
  { id: 'F003', type: 'Blurry Resolution', area: 'Mattuthavani', worker: 'Worker_04', confidence: '72%', status: 'Resolved', image: 'https://picsum.photos/seed/fraud3/400/300' },
  { id: 'F004', type: 'Duplicate Report', area: 'K.Pudur', worker: 'Citizen_99', confidence: '99%', status: 'Flagged', image: 'https://picsum.photos/seed/fraud4/400/300' },
];

export default function FraudLogsPage() {
  const [logs, setLogs] = useState(initialFraudLogs);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const { toast } = useToast();

  const handleReview = (log: any) => {
    setSelectedLog(log);
  };

  const updateLogStatus = (id: string, newStatus: string) => {
    setLogs(prev => prev.map(log => log.id === id ? { ...log, status: newStatus } : log));
    setSelectedLog(null);
    toast({
      title: "Log Updated",
      description: `Fraud log ${id} has been marked as ${newStatus}.`,
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-4 lg:p-8 space-y-6">
        <header className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/municipality"><ArrowLeft className="w-5 h-5" /></Link>
          </Button>
          <h1 className="text-3xl font-headline font-bold text-secondary flex items-center gap-2">
            <ShieldAlert className="w-8 h-8 text-accent" /> AI Fraud Logs
          </h1>
        </header>

        <Card className="border-primary/20">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Detection History</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Log ID</TableHead>
                  <TableHead>Issue Type</TableHead>
                  <TableHead>Area</TableHead>
                  <TableHead>Account Involved</TableHead>
                  <TableHead>AI Confidence</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-bold">{log.id}</TableCell>
                    <TableCell>{log.type}</TableCell>
                    <TableCell>{log.area}</TableCell>
                    <TableCell className="text-muted-foreground">@{log.worker}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-accent text-accent">{log.confidence}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={log.status === 'Flagged' ? 'destructive' : log.status === 'Resolved' ? 'default' : 'secondary'}>
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="gap-2" onClick={() => handleReview(log)}>
                        <Eye className="w-4 h-4" /> Review
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Review Dialog */}
        <Dialog open={!!selectedLog} onOpenChange={() => setSelectedLog(null)}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-accent" /> Fraud Review: {selectedLog?.id}
              </DialogTitle>
              <DialogDescription>
                AI flagged this report from @{selectedLog?.worker} with {selectedLog?.confidence} confidence.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4 py-4">
              <div className="relative aspect-video rounded-lg overflow-hidden border-2 border-accent/20">
                <Image 
                  src={selectedLog?.image || 'https://picsum.photos/seed/fraud/400/300'} 
                  alt="Flagged Evidence" 
                  fill 
                  className="object-cover" 
                />
                <Badge className="absolute top-2 left-2 bg-black/60">FLAGGED IMAGE</Badge>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-muted p-3 rounded-lg">
                  <span className="text-xs text-muted-foreground block">Issue detected:</span>
                  <span className="font-bold">{selectedLog?.type}</span>
                </div>
                <div className="bg-muted p-3 rounded-lg">
                  <span className="text-xs text-muted-foreground block">Ward/Area:</span>
                  <span className="font-bold">{selectedLog?.area}</span>
                </div>
              </div>
              
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 rounded-lg text-xs text-red-600 dark:text-red-400 italic">
                Reason: AI Metadata analysis indicates this photo was taken 12 months ago. GPS spoofing detected.
              </div>
            </div>

            <DialogFooter className="flex gap-2">
              <Button variant="outline" onClick={() => updateLogStatus(selectedLog?.id, 'Dismissed')} className="flex-1">
                <X className="w-4 h-4 mr-2" /> Dismiss
              </Button>
              <Button variant="destructive" onClick={() => updateLogStatus(selectedLog?.id, 'Flagged')} className="flex-1">
                <ShieldAlert className="w-4 h-4 mr-2" /> Maintain Flag
              </Button>
              <Button onClick={() => updateLogStatus(selectedLog?.id, 'Resolved')} className="bg-green-600 hover:bg-green-700 flex-1">
                <CheckCircle className="w-4 h-4 mr-2" /> Resolve Issue
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
