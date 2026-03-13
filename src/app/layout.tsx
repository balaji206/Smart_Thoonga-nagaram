
import type {Metadata} from 'next';
import './globals.css';
import { AuthProvider } from '@/lib/auth-context';
import { LanguageProvider } from '@/lib/language-context';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import WasteChatbot from '@/components/chatbot/WasteChatbot';
import { ThemeProvider } from 'next-themes';

export const metadata: Metadata = {
  title: 'Smart Thoonga Nagaram | Namma Madurai',
  description: 'The City That Never Sleeps - Smart Waste Management Hub',
  icons: {
    icon: 'https://picsum.photos/seed/madurai-icon/32/32',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Belleza&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <FirebaseClientProvider>
            <LanguageProvider>
              <AuthProvider>
                {children}
                <WasteChatbot />
                <Toaster />
              </AuthProvider>
            </LanguageProvider>
          </FirebaseClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
