// ============================================================
// Dota2Analyzer — static data: heroes + sample matches + LH sessions
// Hero portraits: Valve CDN (dota_react), 256x144 native ratio
// ============================================================

const HERO_CDN = "https://cdn.cloudflare.steamstatic.com/apps/dota2/images/dota_react/heroes/";

const HEROES = [
  { id: 1,  name: "Phantom Lancer",   slug: "phantom_lancer" },
  { id: 2,  name: "Faceless Void",    slug: "faceless_void" },
  { id: 3,  name: "Drow Ranger",      slug: "drow_ranger" },
  { id: 4,  name: "Juggernaut",       slug: "juggernaut" },
  { id: 5,  name: "Phantom Assassin", slug: "phantom_assassin" },
  { id: 6,  name: "Witch Doctor",     slug: "witch_doctor" },
  { id: 7,  name: "Abaddon",          slug: "abaddon" },
  { id: 8,  name: "Clockwerk",        slug: "rattletrap" },
  { id: 9,  name: "Lion",             slug: "lion" },
  { id: 10, name: "Undying",          slug: "undying" },
  { id: 11, name: "Mars",             slug: "mars" },
  { id: 12, name: "Shadow Shaman",    slug: "shadow_shaman" },
  { id: 13, name: "Sniper",           slug: "sniper" },
  { id: 14, name: "Bane",             slug: "bane" },
  { id: 15, name: "Lich",             slug: "lich" },
  { id: 16, name: "Pudge",            slug: "pudge" },
  { id: 17, name: "Ursa",             slug: "ursa" },
  { id: 18, name: "Queen of Pain",    slug: "queenofpain" },
  { id: 19, name: "Death Prophet",    slug: "death_prophet" },
  { id: 20, name: "Magnus",           slug: "magnataur" },
  { id: 21, name: "Techies",          slug: "techies" },
  { id: 22, name: "Legion Commander", slug: "legion_commander" },
  { id: 23, name: "Ogre Magi",        slug: "ogre_magi" },
  { id: 24, name: "Doom",             slug: "doom_bringer" },
  { id: 25, name: "Pugna",            slug: "pugna" },
  { id: 26, name: "Axe",              slug: "axe" },
  { id: 27, name: "Vengeful Spirit",  slug: "vengefulspirit" },
  { id: 28, name: "Hoodwink",         slug: "hoodwink" },
  { id: 29, name: "Dragon Knight",    slug: "dragon_knight" },
  { id: 30, name: "Disruptor",        slug: "disruptor" },
  { id: 31, name: "Necrophos",        slug: "necrolyte" },
  { id: 32, name: "Grimstroke",       slug: "grimstroke" },
  { id: 33, name: "Jakiro",           slug: "jakiro" },
  { id: 34, name: "Ringmaster",       slug: "ringmaster" },
  { id: 35, name: "Anti-Mage",        slug: "antimage" },
  { id: 36, name: "Luna",             slug: "luna" },
  { id: 37, name: "Slark",            slug: "slark" },
  { id: 38, name: "Terrorblade",      slug: "terrorblade" },
  { id: 39, name: "Spectre",          slug: "spectre" },
  { id: 40, name: "Medusa",           slug: "medusa" },
  { id: 41, name: "Morphling",        slug: "morphling" },
  { id: 42, name: "Lifestealer",      slug: "life_stealer" },
  { id: 43, name: "Tidehunter",       slug: "tidehunter" },
  { id: 44, name: "Centaur Warrunner",slug: "centaur" }
];

const heroById = (id) => HEROES.find((h) => h.id === id) || null;
const heroImg = (id) => {
  const h = heroById(id);
  return h ? HERO_CDN + h.slug + ".png" : null;
};

// ------------------------------------------------------------
// Sample matches (newest first by played_at)
// ------------------------------------------------------------
const SEED_MATCHES = [
  {
    id: 14, played_at: "2026-06-09", patch: "7.39",
    my_hero_id: 1, my_support_id: 6, enemy_offlane_id: 22, enemy_support_id: 23,
    networth_at_10: 4350, lane_result: "won", game_result: "win",
    lane_notes: "Лега без сапа первые 3 минуты — спокойно добивал под агром. Огр пришёл на 4й, начали трейдить, но ВД дизейблил.",
    lane_improvements: "Можно было раньше купить вандшарду — пара смертей крипов впустую.",
    game_analysis: "После лайна нормально раскидал иллюзии по карте, дифузал к 18й. Дрались только когда у меня был ульт.",
    game_improvements: "Дважды телепортировался на сейв без обзора — рискованно.",
    game_went_well: "Тайминг дифузала, контроль рун, не умер ни разу до 25й."
  },
  {
    id: 13, played_at: "2026-06-08", patch: "7.39",
    my_hero_id: 2, my_support_id: 15, enemy_offlane_id: 24, enemy_support_id: 25,
    networth_at_10: 3100, lane_result: "even", game_result: "loss",
    lane_notes: "Дум фармил лес с 1го уровня, пугна давила денаем. Лич помогал держать равновесие.",
    lane_improvements: "Слишком много стоял на опыте, когда можно было тянуть большую тягу.",
    game_analysis: "Купил мидас на 14й — поздно. Дум к 25й стал неубиваемым, мои хроносферы ловили по одному.",
    game_improvements: "Мидас либо до 12й, либо не покупать. Хроно надо беречь для их керри, а не тратить на сапов.",
    game_went_well: "Две хорошие хроны в защите трона — затянули игру на 15 минут."
  },
  {
    id: 12, played_at: "2026-06-06", patch: "7.39",
    my_hero_id: 3, my_support_id: 27, enemy_offlane_id: 26, enemy_support_id: 12,
    networth_at_10: 2650, lane_result: "lost", game_result: "loss",
    lane_notes: "Акс зашёл за спину со спирали, шаман сразу шаканул — двойное убийство на 2й минуте. Дальше лайн не встал.",
    lane_improvements: "Стоять дальше от деревьев, варды на их заход. После первой смерти надо было свапаться с мидом.",
    game_analysis: "Без фарма дровка бесполезна. Пыталась пушить сайды, но акс с блинком ловил.",
    game_improvements: "Раньше признать проигранный лайн и уйти в лес/другую линию.",
    game_went_well: "Хороший деф вышек глейвами с дистанции."
  },
  {
    id: 11, played_at: "2026-06-04", patch: "7.39",
    my_hero_id: 4, my_support_id: 28, enemy_offlane_id: 10, enemy_support_id: 9,
    networth_at_10: 4020, lane_result: "won", game_result: "win",
    lane_notes: "Зомби без томбы до 6го — худвинк выжигала ману лиону. Спин разменивал все попытки трейда.",
    lane_improvements: "Пару раз жадничал под вышкой без хила.",
    game_analysis: "Быстрый бф к 16й, дальше снежный ком. Омнислэш всегда в цель.",
    game_improvements: "",
    game_went_well: "Дисциплина по фарм-паттерну: линия — лес — линия, без простоев."
  },
  {
    id: 10, played_at: "2026-06-02", patch: "7.39",
    my_hero_id: 5, my_support_id: 30, enemy_offlane_id: 11, enemy_support_id: 32,
    networth_at_10: 3380, lane_result: "even", game_result: "win",
    lane_notes: "Марс копьём отжимал от крипов, грим мазал чернилами. Дизраптор глимпсом возвращал марса под вышку — равный лайн.",
    lane_improvements: "Можно было чаще кидать даггер в денай, мана позволяла.",
    game_analysis: "Сложная середина — марс с ареной ловил. Решила игру покупка бкб на 22й.",
    game_improvements: "Не ходить по карте без обзора, дважды чуть не поймали.",
    game_went_well: "Терпение до бкб, потом 3 файта подряд с рампагой в последнем."
  },
  {
    id: 9, played_at: "2026-05-31", patch: "7.39",
    my_hero_id: 17, my_support_id: 14, enemy_offlane_id: 29, enemy_support_id: 33,
    networth_at_10: 4480, lane_result: "won", game_result: "win",
    lane_notes: "Бейн усыплял ДК на каждый заход — фри лайн. Джакиро только лениво кидал дыхание.",
    lane_improvements: "—",
    game_analysis: "Рошан на 16й с бейном, дальше темп через аегис.",
    game_improvements: "После второго роша расслабился, отдал ненужную смерть на хг.",
    game_went_well: "Ранний рош, контроль темпа, блинк-инициации."
  },
  {
    id: 8, played_at: "2026-05-29", patch: "7.38",
    my_hero_id: 1, my_support_id: 7, enemy_offlane_id: 31, enemy_support_id: 16,
    networth_at_10: 2900, lane_result: "lost", game_result: "loss",
    lane_notes: "Некр и пудж постоянно без маны, но жали кнопки по кд. Абаддон не вытягивал размены — некр перефармливал.",
    lane_improvements: "Меньше трейдиться с некром в его ауре, играть от отвода.",
    game_analysis: "Некр с радиком к 28й, иллюзии таяли. Затяжная игра не в нашу пользу.",
    game_improvements: "Собрать манту раньше диффузала против некра? Спорно, но иллюзии умирали слишком быстро.",
    game_went_well: "Сплит-пуш держал две линии, дотянули до 50й."
  },
  {
    id: 7, played_at: "2026-05-27", patch: "7.38",
    my_hero_id: 3, my_support_id: 6, enemy_offlane_id: 8, enemy_support_id: 21,
    networth_at_10: 3550, lane_result: "even", game_result: "win",
    lane_notes: "Клок прыгал коготками, но ВД сразу же давал каск. Течис минировал лес — фармить было неприятно.",
    lane_improvements: "Купить раньше квеллинг, добивание под вышкой страдало.",
    game_analysis: "Выиграли через грамотные покупки — гем на сапорте закрыл мины.",
    game_improvements: "Чуть раньше начать пушить мид, давали много пространства.",
    game_went_well: "Позиционирование в файтах — клок ни разу не докатился."
  },
  {
    id: 6, played_at: "2026-05-25", patch: "7.38",
    my_hero_id: 2, my_support_id: 12, enemy_offlane_id: 20, enemy_support_id: 13,
    networth_at_10: 3720, lane_result: "won", game_result: "loss",
    lane_notes: "Шаман закусывал магнуса на каждом заходе. Снайпер на лайне бесполезен — выиграли размены.",
    lane_improvements: "",
    game_analysis: "Прокаст магнуса решал каждый файт — РП ловило 3+. Снайпер с дистанции добивал. Хроно не успевал поставить.",
    game_improvements: "Бкб до 25й обязателен против магнуса. Заходить в файт после его РП, а не до.",
    game_went_well: "Лайн и первые 15 минут по фарму шли с опережением."
  },
  {
    id: 5, played_at: "2026-05-23", patch: "7.38",
    my_hero_id: 4, my_support_id: 9, enemy_offlane_id: 34, enemy_support_id: 6,
    networth_at_10: 3940, lane_result: "won", game_result: "win",
    lane_notes: "Рингмастер — странный лайн, много непонятных кнопок, но урона мало. Лион финганул обоих на 5й.",
    lane_improvements: "Внимательнее с хилом ВД, пару раз дрался в его каск.",
    game_analysis: "Ровная игра, выиграли мид-гейм за счёт ульты лиона по кд.",
    game_improvements: "—",
    game_went_well: "Синергия с лионом: стан → спин, ни одного промаха."
  },
  {
    id: 4, played_at: "2026-05-21", patch: "7.38",
    my_hero_id: 5, my_support_id: 27, enemy_offlane_id: 22, enemy_support_id: 18,
    networth_at_10: 2480, lane_result: "lost", game_result: "loss",
    lane_notes: "Лега дуэлила на 6м — венга свапнула, но обе умерли. Квопа с мида роумила без ответа.",
    lane_improvements: "Следить за миссами мида, играть от своей вышки после 6го уровня леги.",
    game_analysis: "Лега набрала урон с дуэлей и стала неостановима. Фантомка без фарма — не герой.",
    game_improvements: "Запросить помощь мида/леса раньше, лайн был проигран уже к 8й минуте.",
    game_went_well: "Несколько хороших блюр-доджей, выжила в безнадёжных ситуациях."
  },
  {
    id: 3, played_at: "2026-05-19", patch: "7.38",
    my_hero_id: 17, my_support_id: 15, enemy_offlane_id: 24, enemy_support_id: 19,
    networth_at_10: 3850, lane_result: "even", game_result: "win",
    lane_notes: "Дум жрал крипа и фармил спокойно, ДП пушила волны. Лич замораживал — держали равновесие.",
    lane_improvements: "Можно было агрессивнее на 7м с ультой, дум без сапа стоял.",
    game_analysis: "Ключ — варды на их лес и ловля ДП до файтов.",
    game_improvements: "",
    game_went_well: "Тащил файты ультой по думу, лич сейвил щитом."
  },
  {
    id: 2, played_at: "2026-05-17", patch: "7.38",
    my_hero_id: 1, my_support_id: 30, enemy_offlane_id: 26, enemy_support_id: 33,
    networth_at_10: 3260, lane_result: "even", game_result: "win",
    lane_notes: "Акс крутился в крипах, джакиро поджигал. Дизраптор глимпсами срывал каждый его заход.",
    lane_improvements: "Точнее блокировать первую волну, лайн уехал к их вышке.",
    game_analysis: "Классическая ПЛ-игра: тихий фарм до 25й, потом карта в иллюзиях.",
    game_improvements: "Один раз попал в статик стром без бкб — повезло выжить.",
    game_went_well: "Маппинг иллюзий, давление на все три линии одновременно."
  },
  {
    id: 1, played_at: "2026-05-15", patch: "7.38",
    my_hero_id: 3, my_support_id: 28, enemy_offlane_id: 10, enemy_support_id: 16,
    networth_at_10: 3010, lane_result: "lost", game_result: "win",
    lane_notes: "Зомби с томбой на 3й — лайн встал. Пудж хукал из тумана, худвинк дважды спасала выстрелом.",
    lane_improvements: "Сразу уходить с лайна при томбе, не кормить плеть.",
    game_analysis: "Ушла фармить лес и сайды, вернулась к 20й с мс. Зомби к лейту бесполезен.",
    game_improvements: "Быстрее принимать решение о ротации, минут 5 потеряла впустую.",
    game_went_well: "Не тильтанула после лайна, отфармилась и решила лейт."
  }
];

// ------------------------------------------------------------
// LH trainer sessions (newest first)
// ------------------------------------------------------------
const SEED_LH_SESSIONS = [
  { id: 9, done_at: "2026-06-09", hero_id: 1, last_hits: 86, total: 107, notes: "Лучший результат, фокус на агро-таймингах" },
  { id: 8, done_at: "2026-06-07", hero_id: 3, last_hits: 71, total: 104, notes: "" },
  { id: 7, done_at: "2026-06-05", hero_id: 1, last_hits: 79, total: 105, notes: "" },
  { id: 6, done_at: "2026-06-02", hero_id: 4, last_hits: 74, total: 102, notes: "Без квеллинга" },
  { id: 5, done_at: "2026-05-30", hero_id: 3, last_hits: 63, total: 103, notes: "Сложно с анимацией после ПЛ" },
  { id: 4, done_at: "2026-05-27", hero_id: 1, last_hits: 72, total: 106, notes: "" },
  { id: 3, done_at: "2026-05-24", hero_id: 4, last_hits: 66, total: 101, notes: "" },
  { id: 2, done_at: "2026-05-21", hero_id: 1, last_hits: 64, total: 105, notes: "Первая сессия после перерыва" },
  { id: 1, done_at: "2026-05-18", hero_id: 3, last_hits: 49, total: 100, notes: "Разогрев" }
];

Object.assign(window, { HEROES, HERO_CDN, heroById, heroImg, SEED_MATCHES, SEED_LH_SESSIONS });
