"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth as useFirebaseService, useFirestore } from '@/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, getDocs, collection, query, where, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PrimaryRole } from '@/lib/auth-context';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ShieldCheck, User } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const auth = useFirebaseService();
  const db = useFirestore();
  const { toast } = useToast();

  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const [role, setRole] = useState<PrimaryRole>('user');
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    shopName: '',
    shopType: '',
    govtId: '',
  });

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber || !formData.name) return toast({ variant: "destructive", title: "Error", description: "Name and Phone Number are required" });
    setLoading(true);
    try {
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone }), // Removed email requirement for SMS
      });
      
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to send OTP');

      setOtpSent(true);
      toast({ title: "OTP Sent", description: data.message || "Please check your email for the OTP." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) return;
    setLoading(true);
    try {
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;

      const response = await fetch('/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone, otp }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to verify OTP');

      const deterministicPassword = data.password;

      // We don't have their email anymore since we removed the field.
      // We will generate a secure placeholder email for Firebase Auth based on their phone number.
      const placeholderEmail = `${formattedPhone}@smart-thoonga-nagaram.local`;

      // Log them into Firebase properly using the verified deterministic static password
      const userCredential = await createUserWithEmailAndPassword(auth, placeholderEmail, deterministicPassword);
      const user = userCredential.user;

      await updateProfile(user, { displayName: formData.name });

      // Find existing phone user or fallback email
      const usersRef = collection(db, 'users');
      // If user provided an email during email-signup earlier, but is now doing phone auth with the same number...
      let q = query(usersRef, where('phoneNumber', '==', formattedPhone));
      let querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        q = query(usersRef, where('email', '==', formattedPhone)); // Older schemas
        querySnapshot = await getDocs(q);
      }

      let docIdToUse = user.uid;
      let associatedEmail = formattedPhone;

      if (!querySnapshot.empty) {
        // User document already exists, update it instead of creating a new one
        docIdToUse = querySnapshot.docs[0].id;
        associatedEmail = querySnapshot.docs[0].data().email || formattedPhone;
      }
      
      await setDoc(doc(db, 'users', docIdToUse), {
        id: docIdToUse,
        email: associatedEmail, // Preserve their real email if they had one, else use phone
        phoneNumber: formattedPhone,
        fullName: formData.name,
        primaryRole: role,
        points: 0,
        credits: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...(role === 'municipality' && { govtId: formData.govtId }),
        ...(role === 'shopkeeper' && { shopName: formData.shopName, shopType: formData.shopType }),
      }, { merge: true });

      toast({
        title: "Vanakkam!",
        description: `Welcome to Smart Thoonga Nagaram, ${formData.name}.`,
      });
      router.push(`/dashboard/${role}`);
    } catch (error: any) {
      toast({ variant: "destructive", title: "Registration Failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: formData.name });

      await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        email: formData.email,
        fullName: formData.name,
        primaryRole: role,
        points: 0,
        credits: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        ...(role === 'municipality' && { govtId: formData.govtId }),
        ...(role === 'shopkeeper' && { shopName: formData.shopName, shopType: formData.shopType }),
      });

      toast({
        title: "Vanakkam!",
        description: `Welcome to Smart Thoonga Nagaram, ${formData.name}. Your profile is ready.`,
      });
      router.push(`/dashboard/${role}`);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary via-secondary to-accent" />
      
      <Card className="w-full max-w-md shadow-2xl border-primary/20 bg-card rounded-3xl">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary rounded-2xl flex items-center justify-center shadow-lg mb-2">
            <User className="w-8 h-8 text-secondary" />
          </div>
          <CardTitle className="text-4xl font-headline font-bold text-secondary tracking-tight">City Registry</CardTitle>
          <CardDescription className="text-base font-medium">Building a cleaner, smarter heritage city.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6 p-1 bg-muted/50 rounded-xl">
            <button
              type="button"
              onClick={() => setAuthMethod('email')}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${authMethod === 'email' ? 'bg-background shadow-md text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Email Sign Up
            </button>
            <button
              type="button"
              onClick={() => { setAuthMethod('phone'); setOtpSent(false); }}
              className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${authMethod === 'phone' ? 'bg-background shadow-md text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Phone Sign Up
            </button>
          </div>

          {authMethod === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Select Role</Label>
                  <Select value={role} onValueChange={(v) => setRole(v as PrimaryRole)}>
                    <SelectTrigger className="h-14 border-primary/20 text-lg font-bold rounded-xl">
                      <SelectValue placeholder="Select your city role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user" className="font-bold">🏠 Citizen (Report & Earn)</SelectItem>
                      <SelectItem value="worker" className="font-bold">👷 Field Crew (Clean & Earn)</SelectItem>
                      <SelectItem value="municipality" className="font-bold">🏛️ Ward Official (Manage)</SelectItem>
                      <SelectItem value="shopkeeper" className="font-bold">🛍️ Shopkeeper Partner</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Full Name</Label>
                  <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Muthu Kumar" required className="h-12 border-primary/20 rounded-xl" />
                </div>
                <div className="space-y-2">
                  <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Email</Label>
                  <Input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} placeholder="muthu@email.com" required className="h-12 border-primary/20 rounded-xl" />
                </div>
                {role === 'municipality' && (
                  <div className="space-y-2">
                    <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Government ID</Label>
                    <Input value={formData.govtId} onChange={(e) => setFormData({...formData, govtId: e.target.value})} placeholder="MC-2024-XXXX" required className="h-12 border-primary/20 rounded-xl" />
                  </div>
                )}
                {role === 'shopkeeper' && (
                  <div className="space-y-2">
                    <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Business Name</Label>
                    <Input value={formData.shopName} onChange={(e) => setFormData({...formData, shopName: e.target.value})} placeholder="Madurai Grand Sweets" required className="h-12 border-primary/20 rounded-xl" />
                  </div>
                )}
                <div className="space-y-2">
                  <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Password</Label>
                  <Input type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required className="h-12 border-primary/20 rounded-xl" />
                </div>
              </div>
              <Button type="submit" className="w-full bg-secondary text-white h-14 shadow-xl text-lg font-bold uppercase tracking-widest rounded-xl" disabled={loading}>
                {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-3" /> Initializing...</> : "Create City Profile"}
              </Button>
            </form>
          ) : (
            <div className="space-y-6">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Select Role</Label>
                      <Select value={role} onValueChange={(v) => setRole(v as PrimaryRole)}>
                        <SelectTrigger className="h-14 border-primary/20 text-lg font-bold rounded-xl">
                          <SelectValue placeholder="Select your city role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user" className="font-bold">🏠 Citizen (Report & Earn)</SelectItem>
                          <SelectItem value="worker" className="font-bold">👷 Field Crew (Clean & Earn)</SelectItem>
                          <SelectItem value="municipality" className="font-bold">🏛️ Ward Official (Manage)</SelectItem>
                          <SelectItem value="shopkeeper" className="font-bold">🛍️ Shopkeeper Partner</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Full Name</Label>
                      <Input value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} placeholder="e.g. Muthu Kumar" required className="h-12 border-primary/20 rounded-xl" />
                    </div>
                    <div className="space-y-2">
                      <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Phone Number</Label>
                      <Input type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="9876543210" required className="h-12 border-primary/20 rounded-xl" />
                    </div>
                    {role === 'municipality' && (
                      <div className="space-y-2">
                        <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Government ID</Label>
                        <Input value={formData.govtId} onChange={(e) => setFormData({...formData, govtId: e.target.value})} placeholder="MC-2024-XXXX" required className="h-12 border-primary/20 rounded-xl" />
                      </div>
                    )}
                    {role === 'shopkeeper' && (
                      <div className="space-y-2">
                        <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Business Name</Label>
                        <Input value={formData.shopName} onChange={(e) => setFormData({...formData, shopName: e.target.value})} placeholder="Madurai Grand Sweets" required className="h-12 border-primary/20 rounded-xl" />
                      </div>
                    )}
                  </div>
                  <Button type="submit" className="w-full bg-secondary text-white h-14 shadow-xl text-lg font-bold uppercase tracking-widest rounded-xl" disabled={loading}>
                    {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-3" /> Sending...</> : "Send OTP"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Enter OTP</Label>
                      <Input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" required className="h-12 border-primary/20 rounded-xl text-center tracking-[0.5em] text-lg" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-secondary text-white h-14 shadow-xl text-lg font-bold uppercase tracking-widest rounded-xl" disabled={loading}>
                    {loading ? <><Loader2 className="w-5 h-5 animate-spin mr-3" /> Verifying...</> : "Verify & Complete Profile"}
                  </Button>
                </form>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <div className="text-sm text-center text-muted-foreground font-medium">
            Already registered? <Link href="/login" className="text-secondary font-bold hover:underline">Log in here</Link>
          </div>
          <Link href="/" className="text-xs text-center font-bold text-accent uppercase tracking-widest hover:underline flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" /> Back to Gateway
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}