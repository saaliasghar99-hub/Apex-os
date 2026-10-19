import Sidebar from "@/app/components/Sidebar";
import Header from "@/app/components/Header";
import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "APEX OS",
  description: "Professional Trading Terminal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
  <link rel="manifest" href="/manifest.json" />
</head>
      <body className="bg-black text-white min-h-screen">
        <main className="min-h-screen flex">
          <Sidebar />

          <section className="flex-1 min-w-0 w-full p-4 pt-20 md:p-8">
            <Header />

            {children}
          </section>
        </main>
        <script
  dangerouslySetInnerHTML={{
    __html: `
      if ("serviceWorker" in navigator) {
        window.addEventListener("load", () => {
          navigator.serviceWorker.register("/sw.js");
        });
      }
    `,
  }}
/>
      </body>
    </html>
  );
}