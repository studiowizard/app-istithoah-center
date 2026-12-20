import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400','500','600','700','800'], display: 'swap' });
export const metadata: Metadata = { title: 'Istithoah Center — Dashboard' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="id"><body className={jakarta.className}>{children}</body></html>;
}
