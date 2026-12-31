"use client";
import { createClient } from "@/lib/supabase/client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
export default function AuthForm() {
  const router=useRouter(), params=useSearchParams();
  const requested=params.get("redirectTo")||"/dashboard";
  const redirectTo=requested.startsWith("/")&&!requested.startsWith("//")&&!requested.includes("\\")?requested:"/dashboard";
  const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[showPassword,setShowPassword]=useState(false),[loading,setLoading]=useState(false),[error,setError]=useState("");
  async function signIn(event: React.FormEvent) {
    event.preventDefault();setLoading(true);setError("");
    try { const {error}=await createClient().auth.signInWithPassword({email,password});if(error)throw error;router.push(redirectTo);router.refresh(); }
    catch(err) { setError(err instanceof Error?err.message:"Unable to sign in."); }
    finally { setLoading(false); }
  }
  return <div className="space-y-5"><p role="status" className="rounded-lg border border-warning/20 p-3 text-sm text-warning">New registration and AI generation are paused. Sign in to access your existing saved content and account controls.</p><form onSubmit={signIn} className="space-y-4">{error&&<p role="alert" className="text-error text-sm">{error}</p>}<label className="block text-sm text-gray-300">Email address<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-card-border bg-card px-4 py-2.5 text-white"/></label><label className="block text-sm text-gray-300">Password<span className="relative block mt-2"><input type={showPassword?"text":"password"} autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)} className="w-full rounded-lg border border-card-border bg-card px-4 py-2.5 pr-10 text-white"/><button type="button" aria-label={showPassword?"Hide password":"Show password"} onClick={()=>setShowPassword(!showPassword)} className="absolute top-3 right-3 text-gray-400">{showPassword?<EyeOff className="h-4 w-4"/>:<Eye className="h-4 w-4"/>}</button></span></label><button disabled={loading} type="submit" className="w-full inline-flex items-center justify-center rounded-lg bg-gradient-premium px-4 py-3 text-white text-sm font-semibold disabled:opacity-40">{loading?<Loader2 className="h-4 w-4 animate-spin"/>:"Sign in to existing account"}</button></form><p className="text-sm text-gray-400 text-center">No account? <Link href="/preview" className="text-neon-cyan underline">Try the free Release Draft Desk</Link> without signing up.</p></div>
}
