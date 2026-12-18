import './globals.css';

export const metadata = {
  title: 'Entreno',
  description: 'Fuerza, cardio, movilidad y wellness con tu entrenador',
  manifest: '/manifest.webmanifest',
};
export const viewport = { themeColor: '#111111', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet" />
        <link rel="icon" href="/icono.svg" />
        <link rel="apple-touch-icon" href="/icono.svg" />
      </head>
      <body>{children}</body>
    </html>
  );
}
