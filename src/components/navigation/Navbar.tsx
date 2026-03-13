"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useLanguage } from '@/lib/language-context';
import { Button } from '@/components/ui/button';
import { Bell, User, Globe, LogOut, LayoutDashboard, Menu, X as CloseIcon } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import logo from '../../../logo.jpeg';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  if (!mounted) return null;

  const NavLinks = () => (
    <>
      <Link 
        href="/community" 
        className="text-sm font-bold text-white hover:text-primary transition-colors px-3 py-1 uppercase tracking-widest"
        onClick={() => setIsOpen(false)}
      >
        {t('nav.community')}
      </Link>
      <Link 
        href="/news" 
        className="text-sm font-bold text-white hover:text-primary transition-colors px-3 py-1 uppercase tracking-widest"
        onClick={() => setIsOpen(false)}
      >
        {t('nav.news')}
      </Link>
      <Link 
        href="/feed" 
        className="text-sm font-bold text-white hover:text-primary transition-colors px-3 py-1 uppercase tracking-widest"
        onClick={() => setIsOpen(false)}
      >
        {t('nav.feed')}
      </Link>
    </>
  );

  return (
    <nav className="sticky top-0 z-50 w-full bg-background/60 backdrop-blur-2xl border-b border-white/5 transition-all duration-300">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-12 h-12 overflow-hidden rounded-xl shadow-2xl group-hover:scale-105 transition-transform">
            <Image 
              src={logo} 
              alt="Madurai Logo" 
              fill 
              className="object-cover"
              priority
            />
          </div>
          <div className="hidden sm:block">
            <span className="block font-headline font-bold text-xl leading-none text-white tracking-tight">
              {t('nav.title')}
            </span>
            <span className="block text-[10px] uppercase tracking-[0.3em] text-primary font-bold mt-1">
              {t('nav.subtitle')}
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-8">
          <NavLinks />
        </div>

        <div className="flex items-center gap-4">
          {/* Language Toggle */}
          <div className="flex items-center gap-2 mr-2">
            <Button variant="ghost" size="icon" onClick={() => setLang(lang === 'EN' ? 'TA' : 'EN')} className="text-white hover:text-primary">
              <Globe className="w-5 h-5" />
            </Button>
            <span className="text-xs font-bold text-primary w-8 hidden sm:inline-block">
              {lang === 'EN' ? 'EN' : 'தமிழ்'}
            </span>
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" className="relative text-white hover:text-primary hidden sm:flex">
                <Bell className="w-5 h-5" />
                <span className="absolute top-2 right-2 w-2 h-2 bg-secondary rounded-full border-2 border-background" />
              </Button>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="gap-2 border-primary/30 hover:bg-primary/10 rounded-xl h-11 px-5">
                    <User className="w-4 h-4 text-primary" />
                    <span className="hidden sm:inline font-bold text-white">{user.displayName || 'Profile'}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-64 p-3 shadow-2xl bg-card border-white/10 rounded-2xl">
                  <div className="px-3 py-2 text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-2 border-b border-white/5 pb-3">
                    Role: {user.primaryRole}
                  </div>
                  <DropdownMenuItem asChild className="rounded-xl focus:bg-primary/10">
                    <Link href={`/dashboard/${user.primaryRole}`} className="cursor-pointer flex items-center gap-3 py-2.5">
                      <LayoutDashboard className="w-4 h-4 text-primary" />
                      <span className="font-semibold text-white">Dashboard</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/5" />
                  <DropdownMenuItem className="cursor-pointer flex items-center gap-3 py-2.5 text-destructive focus:bg-destructive/10 rounded-xl" onClick={handleLogout}>
                    <LogOut className="w-4 h-4" />
                    <span className="font-semibold">Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Button variant="ghost" className="font-bold text-white hover:text-primary hidden sm:flex uppercase text-xs tracking-widest" asChild>
                <Link href="/login">{t('nav.login')}</Link>
              </Button>
              <Button className="bg-primary text-background font-bold shadow-xl hover:bg-primary/90 rounded-xl px-6 h-11 uppercase text-xs tracking-widest" asChild>
                <Link href="/signup">{t('nav.signup')}</Link>
              </Button>
            </div>
          )}

          {/* Mobile Menu Trigger */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden text-white">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] bg-background border-l border-white/5 p-8">
              <SheetHeader className="sr-only">
                <SheetTitle>Navigation Menu</SheetTitle>
                <SheetDescription>Access city news, community forums, and the public waste transparency feed.</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-8 pt-12">
                <div className="flex flex-col gap-6">
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-primary">City Hub</h3>
                  <div className="flex flex-col gap-4">
                    <NavLinks />
                  </div>
                </div>
                {!user && (
                  <div className="flex flex-col gap-3 pt-8 border-t border-white/5">
                    <Button variant="outline" className="w-full border-primary/20 text-white" asChild onClick={() => setIsOpen(false)}>
                      <Link href="/login">{t('nav.login')}</Link>
                    </Button>
                    <Button className="w-full bg-primary text-background font-bold" asChild onClick={() => setIsOpen(false)}>
                      <Link href="/signup">{t('nav.signup')}</Link>
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>
  );
}