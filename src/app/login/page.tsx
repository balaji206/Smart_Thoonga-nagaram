"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth as useFirebaseService, useFirestore } from '@/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { BellRing } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const auth = useFirebaseService();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber) return toast({ variant: "destructive", title: "Error", description: "Enter phone number" });
    setLoading(true);
    try {
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+91${phoneNumber}`;
      
      // Look up user by phone number to get their associated email address for NodeMailer
      const usersRef = collection(db, 'users');
      let q = query(usersRef, where('phoneNumber', '==', formattedPhone));
      let querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        // Fallback for older profiles where email field holds the phone number
        q = query(usersRef, where('email', '==', formattedPhone));
        querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
           throw new Error("No account found with this phone number. Please sign up.");
        }
      }

      const userEmail = querySnapshot.docs[0].data().email;

      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail, phone: formattedPhone }),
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

      // Silently log the user into Firebase Auth via the deterministic static password
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;
      
      // Attempt direct UID lookup
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const role = docSnap.data().primaryRole;
        toast({ title: "Welcome Back", description: `Logged in as ${role}` });
        router.push(`/dashboard/${role}`);
      } else {
        // Fallback: search by email to establish correct document route
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', data.email));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const userDoc = querySnapshot.docs[0];
          const role = userDoc.data().primaryRole;
          toast({ title: "Welcome Back", description: `Logged in as ${role}` });
          router.push(`/dashboard/${role}`);
        } else {
          throw new Error("Profile not found. Please sign up.");
        }
      }
    } catch (error: any) {
      toast({ variant: "destructive", title: "Verification Failed", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Fetch role from Firestore
      const docRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const role = docSnap.data().primaryRole;
        toast({ title: "Welcome Back", description: `Logged in as ${role}` });
        router.push(`/dashboard/${role}`);
      } else {
        throw new Error("User profile not found in database.");
      }
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error.message || "Please check your credentials.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
      
      <Card className="w-full max-w-md shadow-2xl border-primary/20">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-primary rounded-full flex items-center justify-center shadow-lg mb-2">
            <BellRing className="w-8 h-8 text-secondary" />
          </div>
          <CardTitle className="text-3xl font-headline text-secondary">Vanakkam!</CardTitle>
          <CardDescription>Enter your credentials to manage Madurai's smart ecosystem.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-6 p-1 bg-muted/50 rounded-lg">
            <button
              onClick={() => setAuthMethod('email')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${authMethod === 'email' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Email
            </button>
            <button
              onClick={() => { setAuthMethod('phone'); setOtpSent(false); }}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${authMethod === 'phone' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              Phone Number
            </button>
          </div>

          {authMethod === 'email' ? (
            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="name@example.com" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <Button type="submit" className="w-full bg-secondary hover:bg-secondary/90 text-white h-12 text-lg" disabled={loading}>
                {loading ? "Authenticating..." : "Login to Workspace"}
              </Button>
            </form>
          ) : (
            <div className="space-y-6">
              {!otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input 
                        id="phone" 
                        type="tel" 
                        placeholder="9876543210" 
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-secondary hover:bg-secondary/90 text-white h-12 text-lg" disabled={loading}>
                    {loading ? "Sending..." : "Send OTP"}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="otp">Enter OTP</Label>
                      <Input 
                        id="otp" 
                        type="text" 
                        placeholder="123456" 
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        required 
                      />
                    </div>
                  </div>
                  <Button type="submit" className="w-full bg-secondary hover:bg-secondary/90 text-white h-12 text-lg" disabled={loading}>
                    {loading ? "Verifying..." : "Verify & Login"}
                  </Button>
                </form>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <div className="text-sm text-center text-muted-foreground">
            Don't have an account? <Link href="/signup" className="text-accent font-bold hover:underline">Register Here</Link>
          </div>
          <Link href="/" className="text-xs text-secondary font-medium text-center hover:underline">Back to Home</Link>
        </CardFooter>
      </Card>
    </div>
  );
}
