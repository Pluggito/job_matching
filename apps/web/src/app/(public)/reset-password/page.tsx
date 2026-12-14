"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, RotateCcw, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { requestPasswordReset, resetPassword, verifyPasswordResetCode } from "@/actions/auth";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(60);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [codeVerified, setCodeVerified] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  useEffect(() => inputRefs.current[0]?.focus(), []);

  const verifyCode = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = digits.join("");
    if (code.length !== 6) return setError("Please enter the complete 6-digit reset code");

    setLoading(true);
    setError(null);
    const result = await verifyPasswordResetCode(email, code);
    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setCodeVerified(true);
    setLoading(false);
  };

  const submitNewPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirmPassword) return setError("Passwords do not match");

    setLoading(true);
    setError(null);
    const code = digits.join("");
    const result = await resetPassword(email, code, password);
    if (result.error) {
      setError(result.error);
      setLoading(false);
      return;
    }
    setSuccess(true);
  };

  const resend = async () => {
    if (!email || cooldown > 0 || resending) return;
    setResending(true);
    setError(null);
    const result = await requestPasswordReset(email);
    if (result.error) setError(result.error);
    else {
      setCooldown(60);
      setDigits(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    }
    setResending(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7faf8] p-6">
      <div className="w-full max-w-md rounded-3xl border border-black/5 bg-white p-8 shadow-xl shadow-[var(--ng)]/5">
        <Link href="/" className="inline-block mb-8"><Logo size="md" /></Link>
        {success ? (
          <div className="text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={28} />
            </div>
            <h1 className="font-space text-3xl font-bold text-[var(--ink)]">Password reset</h1>
            <p className="mt-2 text-sm text-black/60">Your password has been changed successfully.</p>
            <button onClick={() => router.push("/login")} className="mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--ng)] text-sm font-bold text-white">
              Continue to login <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="mb-7">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--ng)]/10 bg-[#f0f7f2] text-[var(--ng)]">
                <ShieldCheck size={26} />
              </div>
              <h1 className="font-space text-3xl font-bold text-[var(--ink)]">
                {codeVerified ? "Create a new password" : "Verify reset code"}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-black/60">
                {codeVerified
                  ? "Choose a strong password for your account."
                  : <>Enter the code sent to <strong className="text-[var(--ink)]">{email || "your email"}</strong>.</>}
              </p>
            </div>

            {error && (
              <div className="mb-5 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
                <AlertCircle size={16} className="shrink-0" /><span>{error}</span>
              </div>
            )}

            {!codeVerified ? (
              <>
                <form onSubmit={verifyCode} className="space-y-5">
                  <div>
                    <label className="mb-3 block text-xs font-bold uppercase tracking-widest text-black/50">6-digit reset code</label>
                    <div className="flex justify-between gap-2">
                      {digits.map((digit, index) => (
                        <input
                          key={index}
                          ref={(element) => { inputRefs.current[index] = element; }}
                          type="text"
                          inputMode="numeric"
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          maxLength={1}
                          value={digit}
                          onChange={(event) => {
                            const value = event.target.value.replace(/\D/g, "").slice(-1);
                            setDigits((current) => current.map((item, itemIndex) => itemIndex === index ? value : item));
                            if (value && index < 5) inputRefs.current[index + 1]?.focus();
                            setError(null);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Backspace" && !digits[index] && index > 0) inputRefs.current[index - 1]?.focus();
                          }}
                          className="h-14 w-12 rounded-xl border-2 border-black/10 text-center text-xl font-bold outline-none focus:border-[var(--ng)] sm:w-14"
                        />
                      ))}
                    </div>
                  </div>
                  <button type="submit" disabled={loading || digits.join("").length !== 6} className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--ng)] text-sm font-bold text-white disabled:opacity-50">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                    {loading ? "Verifying..." : "Verify code"}
                    {!loading && <ArrowRight size={16} />}
                  </button>
                </form>

                <div className="mt-6 text-center text-sm text-black/60">
                  {cooldown > 0 ? (
                    <span>Resend code in <strong className="text-[var(--ng)]">{cooldown}s</strong></span>
                  ) : (
                    <button type="button" onClick={resend} disabled={resending} className="inline-flex items-center gap-1 font-bold text-[var(--ng)] hover:underline">
                      {resending ? <Loader2 size={14} className="animate-spin" /> : <RotateCcw size={14} />}
                      Resend code
                    </button>
                  )}
                </div>
              </>
            ) : (
              <form onSubmit={submitNewPassword} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-black/50">New password</label>
                  <input type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="h-12 w-full rounded-xl border border-black/5 bg-[#fafcfa] px-4 text-sm outline-none focus:border-[var(--green)] focus:ring-4 focus:ring-[var(--green)]/10" placeholder="At least 8 characters" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-widest text-black/50">Confirm password</label>
                  <input type="password" required minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="h-12 w-full rounded-xl border border-black/5 bg-[#fafcfa] px-4 text-sm outline-none focus:border-[var(--green)] focus:ring-4 focus:ring-[var(--green)]/10" placeholder="Repeat new password" />
                </div>
                <button type="submit" disabled={loading} className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[var(--ng)] text-sm font-bold text-white disabled:opacity-50">
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {loading ? "Resetting password..." : "Reset password"}
                  {!loading && <ArrowRight size={16} />}
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-[var(--ng)]" /></div>}>
      <ResetPasswordContent />
    </Suspense>
  );
}
