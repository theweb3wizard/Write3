"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, FileText, Library, LayoutDashboard, Settings, BarChart3, Sparkles } from "lucide-react";

type Props = { open: boolean; onOpenChange: (v: boolean) => void };

const routes = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Generate", href: "/generate", icon: FileText },
  { label: "Library", href: "/library", icon: Library },
  { label: "Insights", href: "/insights", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export default function CommandPalette({ open, onOpenChange }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<{ id: string; title: string; platform: string }[]>([]);
  const router = useRouter();

  useEffect(() => {
    if (!open) return;
    if (q.trim().length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResults([]);
      return;
    }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/content?search=${encodeURIComponent(q)}&limit=5`);
        const j = await res.json();
        if (j.success) setResults(j.data.map((d: {id:string; title:string; platform:string})=>({id:d.id, title:d.title, platform:d.platform}))); 
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [q, open]);

  if (!open) return null;

  const filteredRoutes = routes.filter(r => r.label.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] p-4 bg-black/60 backdrop-blur-sm" onClick={() => onOpenChange(false)}>
      <div className="w-full max-w-lg rounded-xl border border-card-border bg-card shadow-2xl overflow-hidden" onClick={e=>e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3 border-b border-card-border">
          <Search className="h-4 w-4 text-gray-500" />
          <input autoFocus value={q} onChange={e=>setQ(e.target.value)} placeholder="Search content or jump to..." className="flex-1 bg-transparent text-sm text-white placeholder-gray-600 outline-none" />
          <span className="text-xs text-gray-600">ESC</span>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filteredRoutes.length>0 && (
            <div className="mb-2">
              <p className="text-xs text-gray-500 px-2 py-1">Pages</p>
              {filteredRoutes.map(r=>{
                const Icon=r.icon;
                return (
                  <button key={r.href} onClick={()=>{ onOpenChange(false); router.push(r.href); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-card-border/50 text-sm text-gray-300 hover:text-white transition text-left">
                    <Icon className="h-4 w-4 text-gray-500" /> {r.label}
                  </button>
                );
              })}
            </div>
          )}
          {results.length>0 && (
            <div>
              <p className="text-xs text-gray-500 px-2 py-1">Content</p>
              {results.map(item=> (
                <button key={item.id} onClick={()=>{ onOpenChange(false); router.push(`/library?id=${item.id}`); }} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-card-border/50 text-sm text-gray-300 hover:text-white transition text-left">
                  <Sparkles className="h-4 w-4 text-electric-indigo" />
                  <span className="truncate">{item.title || "Untitled"}</span>
                  <span className="ml-auto text-xs text-gray-600 capitalize">{item.platform}</span>
                </button>
              ))}
            </div>
          )}
          {q && filteredRoutes.length===0 && results.length===0 && (
            <p className="text-sm text-gray-500 px-3 py-4 text-center">No results for &quot;{q}&quot;</p>
          )}
          {!q && <p className="text-xs text-gray-600 px-3 py-3 text-center">Type to search library or jump to pages. Try &quot;twitter&quot; or &quot;vault&quot;.</p>}
        </div>
      </div>
    </div>
  );
}
