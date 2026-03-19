import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Sales Call Simulator",
  description: "Practice objection handling with AI-powered buyer simulations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-50 font-sans">
        <ClerkProvider
          appearance={{
            variables: {
              colorBackground: "#18181b",
              colorText: "#fafafa",
              colorPrimary: "#3b82f6",
              colorInputBackground: "#27272a",
              colorInputText: "#fafafa",
            },
          }}
        >
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
