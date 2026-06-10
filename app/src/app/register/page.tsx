"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field } from "@/components/Field";
import { fetchMe } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pass, setPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  // Render nothing until the signed-in check has run, like the login page —
  // otherwise a signed-in user briefly sees the form before the redirect.
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    fetchMe().then((u) => {
      if (!alive) return;
      if (u) router.replace("/");
      else setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [router]);

  const nameOk = !!name.trim();
  const passOk = pass.length >= 4 && pass.length <= 200;
  const confirmOk = confirm === pass && confirm !== "";
  const valid = nameOk && passOk && confirmOk;

  const clientError = !nameOk
    ? "Enter a username."
    : pass.length < 4
      ? "Password must be at least 4 characters."
      : pass.length > 200
        ? "Password must be at most 200 characters."
        : "Passwords don't match.";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) {
      setTried(true);
      return;
    }
    setServerError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name.trim(), password: pass }),
      });
      const data: unknown = await res.json();
      if (!res.ok) {
        const msg =
          data && typeof data === "object" && "error" in data && typeof (data as { error: unknown }).error === "string"
            ? (data as { error: string }).error
            : "Could not create the account.";
        setServerError(msg);
        setBusy(false);
        return;
      }
      // Session cookie is set by the server; stay busy through the
      // navigation so a double-click can't re-POST.
      router.replace("/");
    } catch {
      setServerError("Could not create the account — network error.");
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
            <p className="login-sub">Create your account</p>
          </div>
        </div>
        <Field label="Username" className={tried && !nameOk ? "field-error" : ""}>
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
        <Field label="Password" hint="min 4 characters" className={tried && !passOk ? "field-error" : ""}>
          <input
            className="input"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
        </Field>
        <Field label="Confirm password" className={tried && !confirmOk ? "field-error" : ""}>
          <input
            className="input"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </Field>
        {tried && !valid ? (
          <span className="form-error">{clientError}</span>
        ) : serverError ? (
          <span className="form-error">{serverError}</span>
        ) : null}
        <button type="submit" className="btn btn-primary btn-login" disabled={busy}>
          {busy ? "Creating…" : "Create account"}
        </button>
        <p className="login-alt">
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </form>
    </div>
  );
}
