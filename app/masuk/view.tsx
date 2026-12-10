"use client";

import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { Canvas, LogoMark } from "@/components/shell";
import { ACCOUNTS, isUsername } from "@/lib/accounts";
import { exercise } from "@/lib/mock";
import { useStore } from "@/lib/store";

const input =
  "min-h-11 w-full rounded-input border border-outline bg-surface px-3.5 text-body transition-shadow focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none";

export function MasukView() {
  const router = useRouter();
  const { dispatch } = useStore();
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(0);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user.trim() || !pass) {
      setError(!user.trim() ? "Username wajib diisi." : "Password wajib diisi.");
      setShake((n) => n + 1);
      return;
    }
    setBusy(true);
    setError("");
    setTimeout(() => {
      const name = user.trim().toLowerCase();
      if (!isUsername(name) || pass !== "latihan") {
        setBusy(false);
        setError("Username atau password salah.");
        setShake((n) => n + 1);
        return;
      }
      dispatch({ type: "login", account: name });
      router.push(ACCOUNTS[name].href);
    }, 700);
  };

  return (
    <Canvas>
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
        <motion.form
          noValidate
          onSubmit={submit}
          key={shake}
          initial={shake ? { x: 0 } : { opacity: 0, y: 12 }}
          animate={shake ? { x: [0, -10, 10, -6, 6, 0] } : { opacity: 1, y: 0 }}
          transition={{ duration: shake ? 0.4 : 0.35, ease: [0.2, 0, 0, 1] }}
          className="flex w-full max-w-[440px] flex-col gap-5 rounded-shell bg-surface p-8 shadow-deep"
        >
          <div className="flex flex-col items-start gap-3">
            <div className="flex items-center gap-2.5">
              <LogoMark size={40} />
              <h1 className="font-display text-h1 font-bold">Laboratorium Olah Yudha</h1>
            </div>
            <p className="text-table text-muted">
              {exercise.name} · {exercise.code}
            </p>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-label font-medium">Username</span>
            <input name="username" autoComplete="username" autoFocus value={user} onChange={(e) => { setUser(e.target.value); setError(""); }} className={input} aria-invalid={!!error || undefined} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="flex items-center justify-between text-label font-medium">
              Password
              <button type="button" onClick={() => setShow((v) => !v)} className="focus-ring inline-flex items-center gap-1 rounded-sm text-label text-primary" aria-pressed={show}>
                {show ? <EyeOff className="size-3.5" strokeWidth={1.75} aria-hidden /> : <Eye className="size-3.5" strokeWidth={1.75} aria-hidden />}
                {show ? "Sembunyikan" : "Tampilkan"}
              </button>
            </span>
            <input
              name="password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              value={pass}
              onChange={(e) => { setPass(e.target.value); setError(""); }}
              onKeyUp={(e) => setCaps(e.getModifierState("CapsLock"))}
              className={input}
              aria-invalid={!!error || undefined}
            />
            {caps && <span className="fade-in text-label text-warning">Caps Lock aktif</span>}
          </label>

          <AnimatePresence initial={false}>
            {error && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-2 overflow-hidden rounded-input bg-danger-soft px-3 py-2 text-table text-danger"
              >
                <AlertCircle className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                {error}
              </motion.p>
            )}
          </AnimatePresence>

          <button type="submit" disabled={busy} className="focus-ring press inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary text-body font-semibold text-on-primary transition-opacity hover:opacity-95 disabled:opacity-70">
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {busy ? "Memeriksa…" : "Masuk"}
          </button>

          <p className="text-center text-label text-muted">
            Akun simulasi: <code className="font-mono text-ink">pimpinan</code>, <code className="font-mono text-ink">operator</code>, atau{" "}
            <code className="font-mono text-ink">evaluator</code> · password <code className="font-mono text-ink">latihan</code>
          </p>
        </motion.form>
        <p className="text-label text-muted">Aplikasi latihan. Seluruh data bersifat fiktif.</p>
      </main>
    </Canvas>
  );
}
