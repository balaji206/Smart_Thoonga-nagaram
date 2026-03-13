"use client";

import { useState, use } from 'react';
import Navbar from '@/components/navigation/Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Send, Share2, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

const mockMessages = [
  { id: 1, user: 'Ganesh_32', content: 'I use two separate bins, works great!', time: '10:30 AM' },
  { id: 2, user: 'Selvi_R', content: 'What about wet waste during rains?', time: '10:35 AM' },
  { id: 3, user: 'Muthu_P', content: 'Composting is also a good option for wet waste.', time: '10:40 AM' },
];

export default function DiscussionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { toast } = useToast();
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState('');

  const handleSendMessage = () => {
    if (!newMessage.trim()) return;
    const msg = {
      id: Date.now(),
      user: 'Me',
      content: newMessage,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages([...messages, msg]);
    setNewMessage('');
  };

  const copyJoinLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    toast({
      title: "Link Copied",
      description: "Share this link to invite others to the discussion.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-4 lg:p-8 max-w-4xl space-y-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/community"><ArrowLeft className="w-5 h-5" /></Link>
            </Button>
            <h1 className="text-2xl font-headline font-bold text-secondary">Discussion #{id}</h1>
          </div>
          <Button variant="outline" className="gap-2" onClick={copyJoinLink}>
            <Share2 className="w-4 h-4" /> Generate Join Link
          </Button>
        </header>

        <Card className="border-primary/20 flex flex-col h-[600px]">
          <CardHeader className="border-b bg-muted/30">
            <CardTitle className="text-lg">Community Chat</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 p-0 flex flex-col overflow-hidden">
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {messages.map((m) => (
                  <div key={m.id} className={`flex items-start gap-3 ${m.user === 'Me' ? 'flex-row-reverse' : ''}`}>
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={`https://picsum.photos/seed/${m.user}/100/100`} />
                      <AvatarFallback>{m.user[0]}</AvatarFallback>
                    </Avatar>
                    <div className={`space-y-1 ${m.user === 'Me' ? 'items-end' : ''}`}>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-secondary">{m.user}</span>
                        <span className="text-[10px] text-muted-foreground">{m.time}</span>
                      </div>
                      <div className={`p-3 rounded-2xl text-sm ${
                        m.user === 'Me' 
                          ? 'bg-secondary text-white rounded-tr-none' 
                          : 'bg-muted rounded-tl-none'
                      }`}>
                        {m.content}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="p-4 border-t bg-background flex gap-2">
              <Input 
                placeholder="Type your message..." 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <Button size="icon" className="bg-secondary text-white" onClick={handleSendMessage}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
