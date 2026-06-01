import type { Metadata } from "next";
import "./globals.css";
import NavBar from "@/components/NavBar";

export const metadata: Metadata = {
  title: "Reading Buddy Timer",
  description:
    "Reading Buddy Timer helps families track reading time, pages, and comprehension.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-screen bg-warm-50 flex flex-col">
        <NavBar />
        <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 pb-8">
          {children}
        </main>
        <footer className="border-t border-orange-100 bg-white mt-4">
          <div className="max-w-4xl mx-auto px-4 py-5 text-center">
            <p className="text-gray-400 text-sm">
              Reading Buddy Timer helps families track reading time, pages, and
              comprehension.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
