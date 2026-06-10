"use client";

import { heroById, heroImg } from "@/lib/heroes";

// Valve portraits are 256x144 (16:9). size = height in px.
export function HeroPortrait({
  heroId,
  size = 36,
  title = null,
}: {
  heroId: number | null | undefined;
  size?: number;
  title?: string | null;
}) {
  const hero = heroById(heroId);
  const w = Math.round(size * (16 / 9));
  if (!hero) {
    return (
      <div className="hero-portrait hero-portrait-empty" style={{ width: w, height: size }} title="No hero">
        <span>—</span>
      </div>
    );
  }
  return (
    <div className="hero-portrait" style={{ width: w, height: size }} title={title || hero.name}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={heroImg(heroId)!} alt={hero.name} loading="lazy" draggable="false" />
    </div>
  );
}
