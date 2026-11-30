import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navigation from "./components/Navigation";
import PiedDePage from "./components/PiedDePage";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CampusPrêt",
  description: "Gestion des prêts de matériel informatique du cégep",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-gray-50 text-gray-900">
        <Navigation />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
        <PiedDePage />
      </body>
    </html>
  );
}
