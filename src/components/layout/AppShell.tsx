"use client";

import Link from "next/link";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-deep-space flex">
      <Sidebar />
      <main className="flex-1 lg:ml-0 min-h-screen pt-14 lg:pt-0">
        <div role="status" className="m-4 p-4 rounded-lg border border-warning/20 bg-warning/5 text-warning text-sm">AI generation, voice training, external publishing and new credit purchases are paused. Access saved content or <Link href="/preview" className="underline">use the free Release Draft Desk</Link>.</div>
        {children}
      </main>
    </div>
  );
}
