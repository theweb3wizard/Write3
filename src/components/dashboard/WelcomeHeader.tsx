"use client";

import { useEffect, useState } from "react";
import { useUserStore } from "@/stores/userStore";
import { Zap, Check, Circle } from "lucide-react";
import Link from "next/link";

export default function WelcomeHeader() {
  const { user } = useUserStore();
  const [stats, setStats] = useState<{ projects: number; content: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const [projRes, anaRes] = await Promise.all([fetch("/api/projects"), fetch("/api/analytics")]);
        const projJson = await projRes.json();
        const anaJson = await anaRes.json();
        if (cancelled) return;
        setStats({
          projects: projJson.success ? (projJson.data?.length ?? 0) : 0,
          content: anaJson.success ? (anaJson.data.total_generated ?? 0) : 0,
        });
      } catch { if (!cancelled) setStats({ projects: 0, content: 0 }); }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const hasProject = (stats?.projects ?? 0) > 0;
  const hasContent = (stats?.content ?? 0) > 0;
  const progress = (hasProject ? 1 : 0) + (hasContent ? 1 : 0);

  return (
    <div className="rounded-xl border border-card-border bg-card p-6 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            gm, {user?.username || "builder"} <span className="inline-block">👋</span>
          </h1>
          <p className="text-gray-400 mt-1">Ready to create some Web3-native content?</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-electric-indigo/10 border border-electric-indigo/20">
          <Zap className="h-3.5 w-3.5 text-electric-indigo" />
          <span className="text-xs font-medium text-electric-indigo">{user?.credit_balance ?? 0} credits</span>
        </div>
      </div>
      <div className="rounded-lg bg-deep-space border border-card-border p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-semibold text-white">Onboarding — {progress}/2 steps</p>
          <span className="text-xs text-gray-500">{progress === 2 ? "You’re set!" : "Next: " + (!hasProject ? "Create project" : "Generate content")}</span>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-3 text-sm">
            {hasProject ? <Check className="h-4 w-4 text-success" /> : <Circle className="h-4 w-4 text-gray-600" />}
            <span className={hasProject ? "text-gray-300" : "text-gray-500"}>Create your first project</span>
            {!hasProject && <Link href="/generate" className="ml-auto text-xs text-electric-indigo hover:underline">Create →</Link>}
          </div>
          <div className="flex items-center gap-3 text-sm">
            {hasContent ? <Check className="h-4 w-4 text-success" /> : <Circle className="h-4 w-4 text-gray-600" />}
            <span className={hasContent ? "text-gray-300" : "text-gray-500"}>Generate first piece</span>
            {hasProject && !hasContent && <Link href="/generate" className="ml-auto text-xs text-electric-indigo hover:underline">Generate →</Link>}
            {hasContent && <Link href="/library" className="ml-auto text-xs text-electric-indigo hover:underline">View library →</Link>}
          </div>
        </div>
        <p className="text-xs text-gray-600 mt-3">Checklist is live from your DB — no localStorage.</p>
      </div>
    </div>
  );
}
