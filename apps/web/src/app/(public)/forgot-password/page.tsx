"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Loader2, AlertCircle, Mail } from "lucide-react";
import { Logo } from "@/components/Logo";
import { requestPasswordReset } from "@/actions/auth";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const result = await requestPasswordReset(email);
    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    router.push(`/reset-password?email=${encodeURIComponent(email.trim().toLowerCase())}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7faf8] p-6">
      <div className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-8 shadow-xl shadow-[var(--ng)]/5">
        <Link href="/" className="inline-block mb-8"><Logo size="md" /></Link>
        <div className="mb-8">
          <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--ng)]/10 bg-[#f0f7f2] text-[var(--ng)]">
            <KeyRound size={26} />
          </div>
          <h1 className="font-space text-3xl font-bold text-[var(--ink)]">Forgot password?</h1>
          <p className="mt-2 text-sm leading-relaxed text-black/60">
            Enter your email address and we&apos;ll send you a 6-digit reset code.
          </p>
        </div>

        {error && (
          <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            <AlertCircle size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={submit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-widest text-black/50">Email address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/35" />
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-12 w-full rounded-xl border border-black/5 bg-[#fafcfa] pl-11 pr-4 text-sm text-[var(--ink)] outline-none transition-all focus:border-[var(--green)] focus:bg-white focus:ring-4 focus:ring-[var(--green)]/10"
                placeholder="name@company.com"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || !email}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--ng)] text-sm font-bold text-white transition-all hover:-translate-y-0.5 disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {loading ? "Sending code..." : "Send reset code"}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-black/60">
          Remembered your password?{" "}
          <Link href="/login" className="font-bold text-[var(--ng)] hover:underline">Back to login</Link>
        </p>
      </div>
    </div>
  );
}
