import type { Metadata } from "next";
import { AlertCircle } from "lucide-react";
import { Canvas, LogoMark } from "@/components/shell";
import { exercise } from "@/lib/mock";

export const metadata: Metadata = { title: "Masuk" };

export default function MasukPage() {
  return (
    <Canvas>
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
        <form className="flex w-full max-w-[440px] flex-col gap-5 rounded-shell bg-surface p-8 shadow-deep">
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
            <input
              name="username"
              autoComplete="username"
              className="min-h-11 rounded-input border border-outline bg-surface px-3.5 text-body focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="flex items-center justify-between text-label font-medium">
              Password
              <button type="button" className="focus-ring rounded-sm text-label text-primary">Tampilkan</button>
            </span>
            <input
              name="password"
              type="password"
              autoComplete="current-password"
              className="min-h-11 rounded-input border border-outline bg-surface px-3.5 text-body focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none"
            />
          </label>

          <p role="alert" className="flex items-center gap-2 rounded-input bg-danger-soft px-3 py-2 text-table text-danger">
            <AlertCircle className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
            Username atau password salah.
          </p>

          <button type="submit" className="focus-ring min-h-11 rounded-full bg-primary text-body font-semibold text-on-primary hover:opacity-95">
            Masuk
          </button>

          <div className="nested flex flex-col gap-1 px-4 py-3">
            <span className="text-label font-medium text-muted">Sidik jari sertifikat server</span>
            <code className="font-mono text-label break-all text-ink">SHA-256 4F:2A:91:…:9C</code>
            <span className="text-label text-muted">Cocokkan dengan kartu akun Anda.</span>
          </div>
        </form>
        <p className="text-label text-muted">Aplikasi latihan. Seluruh data bersifat fiktif.</p>
      </main>
    </Canvas>
  );
}
