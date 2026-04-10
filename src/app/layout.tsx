import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sudoku Solutions - Free Online Sudoku Solver & Helper",
  description: "Free online Sudoku solver and helper. Solve any Sudoku puzzle, get hints, check your solution, generate candidates, and more. Features step-by-step solving, difficulty rating, and print support.",
  keywords: ["Sudoku", "Sudoku Solver", "Sudoku Helper", "Sudoku Puzzle", "Online Sudoku", "Free Sudoku", "Sudoku Solutions", "Puzzle Game"],
  authors: [{ name: "Sudoku Solutions" }],
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🧩</text></svg>",
  },
  openGraph: {
    title: "Sudoku Solutions - Free Online Sudoku Solver & Helper",
    description: "Solve any Sudoku puzzle instantly with our free online solver. Get hints, check solutions, and learn solving techniques.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
