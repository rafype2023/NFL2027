import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Perez Playoff NFL App • Super Bowl LXI (2026-2027)",
  description:
    "Escoge tus ganadores de los Playoffs NFL 2026-2027 con re-seeding divisional oficial, Tie-Breakers de Super Bowl LXI y tabla de posiciones en vivo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased dark">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
