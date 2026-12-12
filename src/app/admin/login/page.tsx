"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Lock, Mail, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!isSupabaseConfigured || !supabase) {
      setError(
        "Supabase environment variables are not configured. Update .env.local with your live project URL and anon key."
      );
      return;
    }

    if (!email.trim() || !password) {
      setError("Please enter both your admin email and password.");
      return;
    }

    setLoading(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message || "Invalid email or password.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="ltr"
      className="min-h-screen bg-[#060D1A] bg-grid-architectural flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-white/[0.1] border-t-2 border-t-[#EAB308] bg-[#0A1324] p-7 sm:p-9 shadow-2xl">
        <div className="flex items-center justify-between mb-7 pb-5 border-b border-white/[0.08]">
          <Image
            src="/images/logo1.png"
            alt="NEXO"
            width={110}
            height={36}
            className="h-7 w-auto object-contain"
          />
          <span className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#EAB308]/10 border border-[#EAB308]/30 text-[#EAB308]">
            Command Center
          </span>
        </div>

        <h1 className="text-2xl font-bold text-white mb-1.5">Admin Sign In</h1>
        <p className="text-sm text-white/60 mb-6">
          Authenticate with your NEXO Supabase administrator account.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="admin-email" className="block text-xs text-white/75">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-11 bg-[#060D1A] border border-white/15 rounded-lg pl-10 pr-3.5 text-sm text-white outline-none focus:border-[#EAB308] transition-colors"
                placeholder="admin@nexodigi.website"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-xs text-white/75"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40"
              />
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 bg-[#060D1A] border border-white/15 rounded-lg pl-10 pr-3.5 text-sm text-white outline-none focus:border-[#EAB308] transition-colors"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 text-xs text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-lg px-3.5 py-3"
            >
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg bg-[#EAB308] text-[#060D1A] font-bold text-sm hover:bg-[#facc15] disabled:opacity-60 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            <span>Sign In to Command Center</span>
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-white/[0.08] text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-white/55 hover:text-[#EAB308] transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
