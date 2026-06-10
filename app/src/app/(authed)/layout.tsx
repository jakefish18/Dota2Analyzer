"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Topbar } from "@/components/Topbar";
import { getUser } from "@/lib/auth";

export default function AuthedLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const u = getUser();
    if (!u) {
      router.replace("/login");
      return;
    }
    setUser(u);
    setChecked(true);
  }, [router]);

  if (!checked || !user) return null;

  return (
    <div className="app">
      <Topbar user={user} />
      <main className="main">{children}</main>
    </div>
  );
}
