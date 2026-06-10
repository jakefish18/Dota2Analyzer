// Seed the local DB with the demo dataset from the design handoff
// (14 matches + 9 LH trainer sessions, realistic Russian notes).
// Idempotent: each table is only seeded while it is empty.
//
//   npm run seed
import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SCHEMA } from "../src/lib/schema.mjs";

const appDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const heroes = JSON.parse(fs.readFileSync(path.join(appDir, "src/data/heroes.json"), "utf8"));

const idOf = (name) => {
  if (name === null) return null;
  const hero = heroes.find((h) => h.name === name);
  if (!hero) throw new Error(`Unknown hero in seed data: ${name}`);
  return hero.id;
};

// [played_at, patch, my_hero, my_support, enemy_offlane, enemy_support, nw@10,
//  lane_result, game_result, lane_notes, lane_improvements, game_analysis,
//  game_improvements, game_went_well]
const MATCHES = [
  ["2026-05-15", "7.38", "Drow Ranger", "Hoodwink", "Undying", "Pudge", 3010, "lost", "win",
    "Зомби с томбой на 3й — лайн встал. Пудж хукал из тумана, худвинк дважды спасала выстрелом.",
    "Сразу уходить с лайна при томбе, не кормить плеть.",
    "Ушла фармить лес и сайды, вернулась к 20й с мс. Зомби к лейту бесполезен.",
    "Быстрее принимать решение о ротации, минут 5 потеряла впустую.",
    "Не тильтанула после лайна, отфармилась и решила лейт."],
  ["2026-05-17", "7.38", "Phantom Lancer", "Disruptor", "Axe", "Jakiro", 3260, "even", "win",
    "Акс крутился в крипах, джакиро поджигал. Дизраптор глимпсами срывал каждый его заход.",
    "Точнее блокировать первую волну, лайн уехал к их вышке.",
    "Классическая ПЛ-игра: тихий фарм до 25й, потом карта в иллюзиях.",
    "Один раз попал в статик стром без бкб — повезло выжить.",
    "Маппинг иллюзий, давление на все три линии одновременно."],
  ["2026-05-19", "7.38", "Ursa", "Lich", "Doom", "Death Prophet", 3850, "even", "win",
    "Дум жрал крипа и фармил спокойно, ДП пушила волны. Лич замораживал — держали равновесие.",
    "Можно было агрессивнее на 7м с ультой, дум без сапа стоял.",
    "Ключ — варды на их лес и ловля ДП до файтов.",
    "",
    "Тащил файты ультой по думу, лич сейвил щитом."],
  ["2026-05-21", "7.38", "Phantom Assassin", "Vengeful Spirit", "Legion Commander", "Queen of Pain", 2480, "lost", "loss",
    "Лега дуэлила на 6м — венга свапнула, но обе умерли. Квопа с мида роумила без ответа.",
    "Следить за миссами мида, играть от своей вышки после 6го уровня леги.",
    "Лега набрала урон с дуэлей и стала неостановима. Фантомка без фарма — не герой.",
    "Запросить помощь мида/леса раньше, лайн был проигран уже к 8й минуте.",
    "Несколько хороших блюр-доджей, выжила в безнадёжных ситуациях."],
  ["2026-05-23", "7.38", "Juggernaut", "Lion", "Ringmaster", "Witch Doctor", 3940, "won", "win",
    "Рингмастер — странный лайн, много непонятных кнопок, но урона мало. Лион финганул обоих на 5й.",
    "Внимательнее с хилом ВД, пару раз дрался в его каск.",
    "Ровная игра, выиграли мид-гейм за счёт ульты лиона по кд.",
    "—",
    "Синергия с лионом: стан → спин, ни одного промаха."],
  ["2026-05-25", "7.38", "Faceless Void", "Shadow Shaman", "Magnus", "Sniper", 3720, "won", "loss",
    "Шаман закусывал магнуса на каждом заходе. Снайпер на лайне бесполезен — выиграли размены.",
    "",
    "Прокаст магнуса решал каждый файт — РП ловило 3+. Снайпер с дистанции добивал. Хроно не успевал поставить.",
    "Бкб до 25й обязателен против магнуса. Заходить в файт после его РП, а не до.",
    "Лайн и первые 15 минут по фарму шли с опережением."],
  ["2026-05-27", "7.38", "Drow Ranger", "Witch Doctor", "Clockwerk", "Techies", 3550, "even", "win",
    "Клок прыгал коготками, но ВД сразу же давал каск. Течис минировал лес — фармить было неприятно.",
    "Купить раньше квеллинг, добивание под вышкой страдало.",
    "Выиграли через грамотные покупки — гем на сапорте закрыл мины.",
    "Чуть раньше начать пушить мид, давали много пространства.",
    "Позиционирование в файтах — клок ни разу не докатился."],
  ["2026-05-29", "7.38", "Phantom Lancer", "Abaddon", "Necrophos", "Pudge", 2900, "lost", "loss",
    "Некр и пудж постоянно без маны, но жали кнопки по кд. Абаддон не вытягивал размены — некр перефармливал.",
    "Меньше трейдиться с некром в его ауре, играть от отвода.",
    "Некр с радиком к 28й, иллюзии таяли. Затяжная игра не в нашу пользу.",
    "Собрать манту раньше диффузала против некра? Спорно, но иллюзии умирали слишком быстро.",
    "Сплит-пуш держал две линии, дотянули до 50й."],
  ["2026-05-31", "7.39", "Ursa", "Bane", "Dragon Knight", "Jakiro", 4480, "won", "win",
    "Бейн усыплял ДК на каждый заход — фри лайн. Джакиро только лениво кидал дыхание.",
    "—",
    "Рошан на 16й с бейном, дальше темп через аегис.",
    "После второго роша расслабился, отдал ненужную смерть на хг.",
    "Ранний рош, контроль темпа, блинк-инициации."],
  ["2026-06-02", "7.39", "Phantom Assassin", "Disruptor", "Mars", "Grimstroke", 3380, "even", "win",
    "Марс копьём отжимал от крипов, грим мазал чернилами. Дизраптор глимпсом возвращал марса под вышку — равный лайн.",
    "Можно было чаще кидать даггер в денай, мана позволяла.",
    "Сложная середина — марс с ареной ловил. Решила игру покупка бкб на 22й.",
    "Не ходить по карте без обзора, дважды чуть не поймали.",
    "Терпение до бкб, потом 3 файта подряд с рампагой в последнем."],
  ["2026-06-04", "7.39", "Juggernaut", "Hoodwink", "Undying", "Lion", 4020, "won", "win",
    "Зомби без томбы до 6го — худвинк выжигала ману лиону. Спин разменивал все попытки трейда.",
    "Пару раз жадничал под вышкой без хила.",
    "Быстрый бф к 16й, дальше снежный ком. Омнислэш всегда в цель.",
    "",
    "Дисциплина по фарм-паттерну: линия — лес — линия, без простоев."],
  ["2026-06-06", "7.39", "Drow Ranger", "Vengeful Spirit", "Axe", "Shadow Shaman", 2650, "lost", "loss",
    "Акс зашёл за спину со спирали, шаман сразу шаканул — двойное убийство на 2й минуте. Дальше лайн не встал.",
    "Стоять дальше от деревьев, варды на их заход. После первой смерти надо было свапаться с мидом.",
    "Без фарма дровка бесполезна. Пыталась пушить сайды, но акс с блинком ловил.",
    "Раньше признать проигранный лайн и уйти в лес/другую линию.",
    "Хороший деф вышек глейвами с дистанции."],
  ["2026-06-08", "7.39", "Faceless Void", "Lich", "Doom", "Pugna", 3100, "even", "loss",
    "Дум фармил лес с 1го уровня, пугна давила денаем. Лич помогал держать равновесие.",
    "Слишком много стоял на опыте, когда можно было тянуть большую тягу.",
    "Купил мидас на 14й — поздно. Дум к 25й стал неубиваемым, мои хроносферы ловили по одному.",
    "Мидас либо до 12й, либо не покупать. Хроно надо беречь для их керри, а не тратить на сапов.",
    "Две хорошие хроны в защите трона — затянули игру на 15 минут."],
  ["2026-06-09", "7.39", "Phantom Lancer", "Witch Doctor", "Legion Commander", "Ogre Magi", 4350, "won", "win",
    "Лега без сапа первые 3 минуты — спокойно добивал под агром. Огр пришёл на 4й, начали трейдить, но ВД дизейблил.",
    "Можно было раньше купить вандшарду — пара смертей крипов впустую.",
    "После лайна нормально раскидал иллюзии по карте, дифузал к 18й. Дрались только когда у меня был ульт.",
    "Дважды телепортировался на сейв без обзора — рискованно.",
    "Тайминг дифузала, контроль рун, не умер ни разу до 25й."],
];

// [done_at, hero, last_hits, total, notes]
const LH_SESSIONS = [
  ["2026-05-18", "Drow Ranger", 49, 100, "Разогрев"],
  ["2026-05-21", "Phantom Lancer", 64, 105, "Первая сессия после перерыва"],
  ["2026-05-24", "Juggernaut", 66, 101, ""],
  ["2026-05-27", "Phantom Lancer", 72, 106, ""],
  ["2026-05-30", "Drow Ranger", 63, 103, "Сложно с анимацией после ПЛ"],
  ["2026-06-02", "Juggernaut", 74, 102, "Без квеллинга"],
  ["2026-06-05", "Phantom Lancer", 79, 105, ""],
  ["2026-06-07", "Drow Ranger", 71, 104, ""],
  ["2026-06-09", "Phantom Lancer", 86, 107, "Лучший результат, фокус на агро-таймингах"],
];

const dataDir = path.join(appDir, "data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "dota.db"));
db.pragma("journal_mode = WAL");
db.exec(SCHEMA);

const matchCount = db.prepare("SELECT COUNT(*) AS n FROM matches").get().n;
if (matchCount > 0) {
  console.log(`matches: table already has ${matchCount} rows — skipping.`);
} else {
  const insert = db.prepare(`
    INSERT INTO matches (
      played_at, patch, my_hero_id, my_support_id, enemy_offlane_id, enemy_support_id,
      networth_at_10, lane_result, game_result,
      lane_notes, lane_improvements, game_analysis, game_improvements, game_went_well
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertAll = db.transaction(() => {
    for (const [date, patch, my, sup, off, esup, nw, lane, game, ...notes] of MATCHES) {
      insert.run(date, patch, idOf(my), idOf(sup), idOf(off), idOf(esup), nw, lane, game, ...notes);
    }
  });
  insertAll();
  console.log(`matches: seeded ${MATCHES.length} rows.`);
}

const sessionCount = db.prepare("SELECT COUNT(*) AS n FROM lh_sessions").get().n;
if (sessionCount > 0) {
  console.log(`lh_sessions: table already has ${sessionCount} rows — skipping.`);
} else {
  const insert = db.prepare(
    "INSERT INTO lh_sessions (done_at, hero_id, last_hits, total, notes) VALUES (?, ?, ?, ?, ?)"
  );
  const insertAll = db.transaction(() => {
    for (const [date, hero, lh, total, notes] of LH_SESSIONS) {
      insert.run(date, idOf(hero), lh, total, notes);
    }
  });
  insertAll();
  console.log(`lh_sessions: seeded ${LH_SESSIONS.length} rows.`);
}

db.close();
