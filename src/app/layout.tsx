import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'NOVA // Orbital Textile Terminal & Luxury Commerce',
  description:
    'Kinetic 3D orbital textile telemetry, real-time material inspection, and transactional Supabase luxury commerce.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#060709] font-sans text-[#f4f0e8] antialiased selection:bg-[#c9a96e]/30">
        {children}
      </body>
    </html>
  );
}
