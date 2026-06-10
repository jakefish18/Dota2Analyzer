"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field } from "@/components/Field";
import { getUser, signIn } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pass, setPass] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  // null = still checking; first run (no accounts yet) redirects to /register
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (getUser()) {
      router.replace("/");
      return;
    }
    let alive = true;
    fetch("/api/auth/status")
      .then((res) => (res.ok ? (res.json() as Promise<{ hasUsers: boolean }>) : Promise.resolve({ hasUsers: true })))
      .then(({ hasUsers }) => {
        if (!alive) return;
        if (!hasUsers) router.replace("/register");
        else setReady(true);
      })
      .catch(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, [router]);

  const valid = name.trim() && pass;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) {
      setTried(true);
      return;
    }
    setServerError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name.trim(), password: pass }),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        const msg =
          data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Could not sign in.";
        setServerError(msg);
        setBusy(false);
        return;
      }
      const { username } = data as { username: string };
      signIn(username);
      // Stay busy through the navigation so a double-click can't re-POST.
      router.replace("/");
    } catch {
      setServerError("Could not sign in — network error.");
      setBusy(false);
    }
  };

  if (!ready) return null;

  return (
    <div className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand">
          <span className="brand-mark"></span>
          <div>
            <div className="login-title">Dota2Analyzer</div>
            <p className="login-sub">Your post-game analysis journal</p>
          </div>
        </div>
        <Field label="Username" className={tried && !name.trim() ? "field-error" : ""}>
          <input
            className="input"
            type="text"
            autoFocus
            placeholder="tiana"
            autoComplete="username"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Field>
        <Field label="Password" className={tried && !pass ? "field-error" : ""}>
          <input
            className="input"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
        </Field>
        {tried && !valid ? (
          <span className="form-error">Enter username and password.</span>
        ) : serverError ? (
          <span className="form-error">{serverError}</span>
        ) : null}
        <button type="submit" className="btn btn-primary btn-login" disabled={busy}>
          {busy ? "Signing in…" : "Sign in"}
        </button>
        <p className="login-alt">
          No account? <Link href="/register">Create one</Link>
        </p>
      </form>
    </div>
  );
}
