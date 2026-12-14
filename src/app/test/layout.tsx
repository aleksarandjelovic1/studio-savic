import * as React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { ToastProvider } from "@/components/ui";

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />
        <main className="flex-1">{children}</main>
      </div>
    </ToastProvider>
  );
}
