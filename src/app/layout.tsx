import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { cn } from "@/lib/utils";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: {
    default: "AI Cinema — La sala de cine del futuro",
    template: "%s | AI Cinema",
  },
  description: "La plataforma de referencia para el cine generado con inteligencia artificial. Descubre, valora y comparte cortometrajes y series del futuro.",
  keywords: ["cine IA", "inteligencia artificial", "cortometrajes", "Sora", "Runway", "AI films"],
};

import { Header } from "@/components/layout/header";
import { Toaster } from "sonner";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={cn(geistSans.variable, geistMono.variable, "dark")}>
      <body className="font-sans antialiased text-foreground bg-background">
        <Header />
        {children}
        <Toaster position="top-center" richColors theme="dark" />
      </body>
    </html>
  );
}
