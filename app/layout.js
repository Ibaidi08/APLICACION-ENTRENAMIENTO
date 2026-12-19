import './globals.css';
import Bienvenida from '@/components/Bienvenida';

export const metadata = {
  title: 'ATLAS Pulse',
  description: 'Fuerza, cardio, movilidad y wellness con tu entrenador',
  manifest: '/manifest.webmanifest',
};
export const viewport = { themeColor: '#111111', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&family=Black+Ops+One&family=Orbitron:wght@700&display=swap" rel="stylesheet" />
        <link rel="icon" href="/favicon.ico?v=3" sizes="any" />
        <link rel="icon" href="/favicon-atlas.png?v=3" type="image/png" sizes="64x64" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png?v=2" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black" />
        <meta name="apple-mobile-web-app-title" content="ATLAS Pulse" />
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('bienvenida')||location.pathname==='/login')document.documentElement.classList.add('sin-bienvenida')}catch(e){}" }} />
      </head>
      <body><Bienvenida />{children}</body>
    </html>
  );
}
