import '@fontsource/bodoni-moda/latin-500.css';
import '@fontsource/urbanist/latin-400.css';
import '@fontsource/urbanist/latin-500.css';
import '@fontsource/urbanist/latin-600.css';
import './globals.css';

export const metadata = {
  title: 'SereS Springs Resort & Spa | 5-star luxury resort in Ubud, Bali',
  description: 'SereS Springs Resort & Spa Singakerta, a five-star resort in Ubud with private pool villas by the Wos River, a natural springs pool, SereS Spa Sanctuary, five dining venues and weddings.',
  icons: { icon: '/img/seal.png' },
};
export const viewport = { themeColor: '#103D3B' };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
