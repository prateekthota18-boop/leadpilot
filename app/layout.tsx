import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Clinic Lead Finder",
  description: "Find and manage skincare clinic leads without websites.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className={`${outfit.variable} font-sans antialiased bg-background text-foreground h-full overflow-hidden`}>
        <div className="flex h-full w-full">
          <Sidebar />
          <main className="flex-1 h-full overflow-y-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}

