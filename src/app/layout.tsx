import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Peeps & Pipes",
  description: "Connect with friends on Peeps & Pipes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        {/* Full-page background */}
        <div
          className="fixed inset-0 -z-20 bg-cover bg-center"
          style={{ backgroundImage: "url('/hero-bg.png')" }}
        />
        <div className="fixed inset-0 -z-10 bg-gradient-to-br from-[#0a0e1a]/80 via-[#0f1629]/70 to-[#0a0e1a]/80 backdrop-blur-[2px]" />

        <Navbar />
        <main className="flex-grow flex flex-col relative z-0">
          {children}
        </main>
        <footer className="relative z-0 bg-black/30 backdrop-blur-xl text-gray-400 py-5 text-center text-sm font-medium border-t border-white/10 mt-auto">
          &copy; {new Date().getFullYear()} Peeps &amp; Pipes Network
        </footer>
      </body>
    </html>
  );
}
