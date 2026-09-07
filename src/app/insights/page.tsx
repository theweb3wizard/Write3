"use client";

import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { BarChart3, TrendingUp, FileText, Zap } from "lucide-react";

type Analytics = {
  total_generated: number;
  by_platform: Record<string, number>;
  recent_days: { date: string; count: number }[];
  credit_balance: number;
  free_remaining: number;
  total_generations: number;
};

export default function InsightsPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((j) => { if (j.success) setAnalytics(j.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <AppShell>
        <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-4">
          <div className="h-8 w-48 bg-card-border rounded animate-pulse" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-24 bg-card border border-card-border rounded-xl animate-pulse" />)}
          </div>
        </div>
      </AppShell>
    );
  }

  if (!analytics) {
    return (
      <AppShell>
        <div className="p-4 lg:p-6 max-w-7xl mx-auto">
          <p className="text-sm text-gray-500">Failed to load insights.</p>
        </div>
      </AppShell>
    );
  }

  const platformEntries = Object.entries(analytics.by_platform).sort(([,a],[,b])=>b-a);
  const maxDay = Math.max(...analytics.recent_days.map(d=>d.count), 1);

  return (
    <AppShell>
      <div className="p-4 lg:p-6 max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2"><BarChart3 className="h-6 w-6 text-electric-indigo" /> Insights</h1>
          <p className="text-sm text-gray-500 mt-1">Turn your public generation data into strategy — platform mix, velocity, and credit health.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-card-border bg-card p-4">
            <div className="flex items-center justify-between mb-2"><span className="text-xs text-gray-500">Total Generated</span><FileText className="h-3.5 w-3.5 text-electric-indigo" /></div>
            <p className="text-2xl font-bold text-white">{analytics.total_generated}</p>
            <p className="text-xs text-gray-600 mt-1">{analytics.total_generations} lifetime</p>
          </div>
          <div className="rounded-xl border border-card-border bg-card p-4">
            <div className="flex items-center justify-between mb-2"><span className="text-xs text-gray-500">Credits</span><Zap className="h-3.5 w-3.5 text-warning" /></div>
            <p className="text-2xl font-bold text-white">{analytics.credit_balance}</p>
            <p className="text-xs text-gray-600 mt-1">{analytics.free_remaining}/25 free left</p>
          </div>
          <div className="rounded-xl border border-card-border bg-card p-4">
            <div className="flex items-center justify-between mb-2"><span className="text-xs text-gray-500">Top Platform</span><TrendingUp className="h-3.5 w-3.5 text-neon-cyan" /></div>
            <p className="text-2xl font-bold text-white capitalize">{platformEntries[0]?.[0] ?? "—"}</p>
            <p className="text-xs text-gray-600 mt-1">{platformEntries[0]?.[1] ?? 0} pieces</p>
          </div>
          <div className="rounded-xl border border-card-border bg-card p-4">
            <div className="flex items-center justify-between mb-2"><span className="text-xs text-gray-500">Velocity (14d)</span><BarChart3 className="h-3.5 w-3.5 text-success" /></div>
            <p className="text-2xl font-bold text-white">{analytics.recent_days.slice(-14).reduce((a,b)=>a+b.count,0)}</p>
            <p className="text-xs text-gray-600 mt-1">generations</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-card-border bg-card p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Platform Breakdown</h3>
            {platformEntries.length===0 ? <p className="text-sm text-gray-500">No data yet — generate your first piece.</p> : (
              <div className="space-y-3">
                {platformEntries.map(([plat, count])=> {
                  const pct = analytics.total_generated ? Math.round(count/analytics.total_generated*100) : 0;
                  return (
                    <div key={plat} className="space-y-1">
                      <div className="flex items-center justify-between text-xs"><span className="text-gray-400 capitalize">{plat}</span><span className="text-white font-medium">{count} · {pct}%</span></div>
                      <div className="h-2 rounded-full bg-deep-space overflow-hidden"><div className="h-full bg-gradient-premium rounded-full" style={{width: `${pct}%`}} /></div>
                    </div>
                  );
                })}
              </div>
            )}
            <p className="text-xs text-gray-600 mt-4">Tip: Repurpose top platform content to other channels — one idea, 7 formats.</p>
          </div>

          <div className="rounded-xl border border-card-border bg-card p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Daily Velocity (30d)</h3>
            {analytics.recent_days.length===0 ? <p className="text-sm text-gray-500">No activity.</p> : (
              <div className="flex items-end gap-1 h-32">
                {analytics.recent_days.slice(-30).map(d=> (
                  <div key={d.date} className="flex-1 flex flex-col items-center gap-1">
                    <div className="w-full rounded-t bg-electric-indigo/40 hover:bg-electric-indigo/60 transition cursor-pointer" style={{height: `${Math.max(8, d.count/maxDay*120)}px`}} title={`${d.date}: ${d.count}`} />
                  </div>
                ))}
              </div>
            )}
            <div className="flex justify-between text-[10px] text-gray-600 mt-2">
              <span>{analytics.recent_days[0]?.date ?? ""}</span>
              <span>{analytics.recent_days[analytics.recent_days.length-1]?.date ?? ""}</span>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-card-border bg-card p-5 overflow-x-auto">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Days Table</h3>
          <table className="w-full text-sm">
            <thead><tr className="border-b border-card-border text-gray-500"><th className="text-left py-2">Date</th><th className="text-right py-2">Count</th></tr></thead>
            <tbody>
              {analytics.recent_days.slice(-14).reverse().map(d=> (
                <tr key={d.date} className="border-b border-card-border/50"><td className="py-2 text-gray-300">{d.date}</td><td className="py-2 text-right text-white">{d.count}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards fallback is inherent via grid */}
      </div>
    </AppShell>
  );
}
