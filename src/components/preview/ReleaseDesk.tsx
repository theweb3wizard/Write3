"use client";

import { useState } from "react";
import { ArrowRight, Check, Copy, FileDown, RotateCcw } from "lucide-react";
import { buildDraft, example, warningPhrases, type ReleaseFields } from "./release-draft.mjs";

const blank: ReleaseFields = {project:"",update:"",result:"",limit:"",source:""};
const labels: {key:keyof ReleaseFields;label:string;placeholder:string;limit:number}[] = [
  {key:"project",label:"Project name",placeholder:"e.g. Atlas protocol",limit:100},
  {key:"update",label:"What changed?",placeholder:"A concrete feature, release or event",limit:900},
  {key:"result",label:"What did you observe?",placeholder:"A test result, verified metric or fact",limit:900},
  {key:"limit",label:"What does it not prove?",placeholder:"Test environment, scope, known limitation",limit:900},
  {key:"source",label:"Public source link",placeholder:"https://…",limit:1000},
];
export default function ReleaseDesk() {
  const [fields,setFields] = useState<ReleaseFields>(example);
  const [channel,setChannel] = useState<"x"|"discord">("discord");
  const [draft,setDraft] = useState(() => buildDraft(example,"discord"));
  const [error,setError] = useState("");
  const [reviewed,setReviewed] = useState(false);
  const [copied,setCopied] = useState(false);
  const [dirty,setDirty] = useState(false);
  const warnings = warningPhrases(draft);
  const tooLong = channel === 'x' && Array.from(draft).length > 280;
  function regenerate(nextChannel: "x"|"discord", nextFields=fields) {
    setChannel(nextChannel); setReviewed(false); setCopied(false); setError("");
    try { setDraft(buildDraft(nextFields,nextChannel)); setDirty(false); }
    catch (err) { setDraft(""); setError(err instanceof Error ? err.message : "Unable to prepare draft."); }
  }
  function reset(useExample: boolean) { const next = useExample ? {...example} : {...blank}; setFields(next); setReviewed(false); setCopied(false); setError(""); setDirty(!useExample); setDraft(useExample ? buildDraft(next,channel) : ""); }
  async function copy() {
    try { await navigator.clipboard.writeText(draft); setCopied(true); }
    catch { setError("Copy is unavailable; select and copy the draft from the editor."); }
  }
  function download() {
    const url = URL.createObjectURL(new Blob([draft],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a"); link.href=url; link.download=`write3-${channel}-draft.txt`; link.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center gap-3"><button onClick={()=>reset(true)} className="rounded-lg border border-card-border px-4 py-2 text-sm text-white hover:border-electric-indigo">Load real public example</button><button onClick={()=>reset(false)} className="inline-flex items-center gap-2 rounded-lg border border-card-border px-4 py-2 text-sm text-gray-300 hover:border-gray-400"><RotateCcw className="h-4 w-4"/> Start with my own facts</button></div>
    <div className="grid xl:grid-cols-2 gap-5">
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
        <p className="text-[11px] tracking-widest text-electric-indigo font-bold uppercase">01 / SOURCE BRIEF</p><h2 className="mt-2 text-2xl font-semibold text-white">Give yourself a fact boundary.</h2>
        <p className="mt-2 text-sm text-gray-400">Only share public facts here. This desk combines your fields locally using templates, not an AI model.</p>
        <div className="mt-5 space-y-4">{labels.map(item=><label key={item.key} className="block"><span className="mb-2 block text-sm font-medium text-gray-200">{item.label}</span>{item.key==='project'||item.key==='source'?<input maxLength={item.limit} value={fields[item.key]} placeholder={item.placeholder} onChange={e=>{setFields({...fields,[item.key]:e.target.value});setDirty(true);setReviewed(false);setCopied(false)}} className="w-full rounded-lg border border-card-border bg-deep-space px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-electric-indigo"/>:<textarea rows={3} maxLength={item.limit} value={fields[item.key]} placeholder={item.placeholder} onChange={e=>{setFields({...fields,[item.key]:e.target.value});setDirty(true);setReviewed(false);setCopied(false)}} className="w-full rounded-lg border border-card-border bg-deep-space px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-electric-indigo resize-y"/>}</label>)}</div>
        <button onClick={()=>regenerate(channel)} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-premium px-5 py-3 font-semibold text-sm text-white">Prepare draft <ArrowRight className="h-4 w-4"/></button>
      </section>
      <section className="rounded-2xl border border-card-border bg-card p-5 md:p-7">
        <p className="text-[11px] tracking-widest text-neon-cyan font-bold uppercase">02 / EDITORIAL REVIEW</p><h2 className="mt-2 text-2xl font-semibold text-white">Choose a channel, then check the draft.</h2>
        <div role="group" aria-label="Channel" className="mt-5 flex gap-2">{(["discord","x"] as const).map(option=><button key={option} aria-pressed={channel===option} onClick={()=>regenerate(option)} className={`rounded-lg border px-4 py-2 text-sm font-semibold ${channel===option?"border-electric-indigo bg-electric-indigo/10 text-white":"border-card-border text-gray-400"}`}>{option==="x"?"X / thread notes":"Discord"}</button>)}</div>
        <label className="mt-5 block"><span className="sr-only">Editable draft</span><textarea rows={12} value={draft} onChange={e=>{setDraft(e.target.value);setReviewed(false);setCopied(false)}} placeholder="Your draft will appear here." className="w-full rounded-lg border border-card-border bg-deep-space px-4 py-3 text-sm leading-relaxed text-white focus:outline-none focus:ring-2 focus:ring-electric-indigo resize-y"/></label>
        <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-gray-400"><span>{Array.from(draft).length} characters (simple count)</span>{dirty&&<span className="text-warning">Source changed — prepare draft again.</span>}</div>
        {tooLong&&<p className="mt-3 text-sm text-warning">Longer than 280 characters. Edit into shorter posts or a thread before publishing; no automatic splitting.</p>}
        {warnings.length>0&&<p className="mt-3 text-sm text-warning">Selected keyword warnings: {warnings.join(", ")}. Check the full context yourself.</p>}
        <div className="mt-5 rounded-xl border border-card-border p-4 text-sm text-gray-300"><p className="font-semibold text-white mb-2">Before you copy</p><ul className="space-y-2 list-disc pl-5"><li>Check the source, the numbers and the test environment.</li><li>Keep limitations beside the claims they qualify.</li><li>Remove unsupported promises and edit for your voice.</li></ul><label className="mt-4 flex items-start gap-2 cursor-pointer"><input type="checkbox" checked={reviewed} disabled={!draft||dirty} onChange={e=>setReviewed(e.target.checked)} className="mt-0.5"/><span>I have reviewed the facts, limits and wording.</span></label></div>
        <div className="mt-4 flex flex-wrap gap-3"><button disabled={!reviewed||!draft||dirty} onClick={copy} className="inline-flex items-center gap-2 rounded-lg bg-electric-indigo px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">{copied?<Check className="h-4 w-4"/>:<Copy className="h-4 w-4"/>}{copied?"Copied":"Copy reviewed draft"}</button><button disabled={!reviewed||!draft||dirty} onClick={download} className="inline-flex items-center gap-2 rounded-lg border border-card-border px-4 py-2.5 text-sm text-gray-200 disabled:opacity-40"><FileDown className="h-4 w-4"/> Download .txt</button></div>
        {error&&<p role="alert" className="mt-4 text-sm text-warning">{error}</p>}
      </section>
    </div>
  </div>
}
