"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/app/components/Sidebar";
import Header from "@/app/components/Header";

export default function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  if (pathname === "/preview" || pathname.startsWith("/preview/")) {
    return <>{children}</>;
  }

  return (
    <main className="min-h-screen flex">
      <Sidebar />
      <section className="flex-1 min-w-0 w-full p-4 pt-20 md:p-8">
        <Header />
        {children}
      </section>
    </main>
  );
}
