import heroesJson from "@/data/heroes.json";
import type { Hero } from "./types";

export const HEROES = heroesJson as Hero[];

export const HERO_CDN =
  "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/";

const byId = new Map(HEROES.map((h) => [h.id, h]));

export function heroById(id: number | null | undefined): Hero | null {
  return id == null ? null : byId.get(id) ?? null;
}

export function heroImg(id: number | null | undefined): string | null {
  const h = heroById(id);
  return h ? `${HERO_CDN}${h.slug}.png` : null;
}
