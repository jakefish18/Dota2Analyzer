"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Topbar } from "@/components/Topbar";
import { fetchMe } from "@/lib/auth";

export default function AuthedLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchMe().then((u) => {
      if (!alive) return;
      if (!u) {
        router.replace("/login");
        return;
      }
      setUser(u);
    });
    return () => {
      alive = false;
    };
  }, [router]);

  if (!user) return null;

  return (
    <div className="app">
      <Topbar user={user} />
      <main className="main">{children}</main>
    </div>
  );
}
