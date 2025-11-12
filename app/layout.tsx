import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Cinematic 3D B-roll Generator',
  description: 'Generate featureless humanoid visuals for documentaries and interviews.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
