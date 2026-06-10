"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field } from "@/components/Field";
import { getUser, signIn } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pass, setPass] = useState("");
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (getUser()) router.replace("/");
  }, [router]);

  const valid = name.trim() && pass;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!valid) {
      setTried(true);
      return;
    }
    signIn(name.trim());
    router.replace("/");
  };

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
        {tried && !valid && <span className="form-error">Enter username and password.</span>}
        <button type="submit" className="btn btn-primary btn-login">
          Sign in
        </button>
      </form>
    </div>
  );
}
