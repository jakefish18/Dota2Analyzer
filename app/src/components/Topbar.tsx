"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/lib/auth";

export function Topbar({ user }: { user: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onDoc = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [menuOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await logout();
    router.replace("/login");
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link href="/" className="brand">
          <span className="brand-mark"></span>
          <span className="brand-name">Dota2Analyzer</span>
        </Link>
        <nav className="nav">
          <Link href="/" className={"nav-link" + (pathname === "/" ? " active" : "")}>
            Matches
          </Link>
          <Link href="/trainer" className={"nav-link" + (pathname === "/trainer" ? " active" : "")}>
            LH Trainer
          </Link>
        </nav>
        <Link href="/new" className="btn btn-primary btn-new">
          + New analysis
        </Link>
        <div className="topbar-user" ref={userMenuRef}>
          <button type="button" className="profile-btn" onClick={() => setMenuOpen((o) => !o)}>
            <span className="profile-avatar">{user.charAt(0).toUpperCase()}</span>
            <span className="topbar-username">{user}</span>
            <span className="profile-caret">▾</span>
          </button>
          {menuOpen && (
            <div className="profile-menu">
              <button type="button" className="profile-menu-item" onClick={handleSignOut}>
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
