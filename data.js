// Catalogue intégré.
// Les titres de chaque saga sont rangés ici dans l'ORDRE CHRONOLOGIQUE de l'histoire ;
// l'ordre de sortie est calculé à partir de la date.
// kind : "film" | "serie" (une entrée = une saison) | "special"
// runtime : durée en minutes (pour une saison : durée totale approximative)
// hue : teinte de l'affiche générée (0-360) ; alt : univers alternatif, hors trame principale
const SAGAS = [
  { id: "mcu", name: "Marvel Cinematic Universe", short: "MCU" }
];

const CATALOG = {
  mcu: [
    // Saga de l'Infini
    { id: "mcu-eyes-of-wakanda", kind: "serie", title: "Eyes of Wakanda", season: 1, eps: 4, date: "2025-08-06", phase: 6, runtime: 120, hue: 280, animated: true },
    { id: "mcu-cap-1", kind: "film", title: "Captain America : First Avenger", date: "2011-07-22", phase: 1, runtime: 124, hue: 218 },
    { id: "mcu-captain-marvel", kind: "film", title: "Captain Marvel", date: "2019-03-08", phase: 3, runtime: 123, hue: 42 },
    { id: "mcu-iron-man", kind: "film", title: "Iron Man", date: "2008-05-02", phase: 1, runtime: 126, hue: 8 },
    { id: "mcu-iron-man-2", kind: "film", title: "Iron Man 2", date: "2010-05-07", phase: 1, runtime: 124, hue: 2 },
    { id: "mcu-hulk", kind: "film", title: "L'Incroyable Hulk", date: "2008-06-13", phase: 1, runtime: 112, hue: 125 },
    { id: "mcu-thor", kind: "film", title: "Thor", date: "2011-05-06", phase: 1, runtime: 115, hue: 205 },
    { id: "mcu-avengers", kind: "film", title: "Avengers", date: "2012-05-04", phase: 1, runtime: 143, hue: 232 },
    { id: "mcu-thor-2", kind: "film", title: "Thor : Le Monde des ténèbres", date: "2013-11-08", phase: 2, runtime: 112, hue: 195 },
    { id: "mcu-iron-man-3", kind: "film", title: "Iron Man 3", date: "2013-05-03", phase: 2, runtime: 130, hue: 18 },
    { id: "mcu-cap-2", kind: "film", title: "Captain America : Le Soldat de l'hiver", date: "2014-04-04", phase: 2, runtime: 136, hue: 222 },
    { id: "mcu-gotg", kind: "film", title: "Les Gardiens de la Galaxie", date: "2014-08-01", phase: 2, runtime: 121, hue: 322 },
    { id: "mcu-gotg-2", kind: "film", title: "Les Gardiens de la Galaxie Vol. 2", date: "2017-05-05", phase: 3, runtime: 136, hue: 300 },
    { id: "mcu-groot-1", kind: "serie", title: "Je s'appelle Groot", season: 1, eps: 5, date: "2022-08-10", phase: 4, runtime: 20, hue: 110, animated: true },
    { id: "mcu-groot-2", kind: "serie", title: "Je s'appelle Groot", season: 2, eps: 5, date: "2023-09-06", phase: 5, runtime: 20, hue: 100, animated: true },
    { id: "mcu-ultron", kind: "film", title: "Avengers : L'Ère d'Ultron", date: "2015-05-01", phase: 2, runtime: 141, hue: 245 },
    { id: "mcu-ant-man", kind: "film", title: "Ant-Man", date: "2015-07-17", phase: 2, runtime: 117, hue: 352 },
    { id: "mcu-civil-war", kind: "film", title: "Captain America : Civil War", date: "2016-05-06", phase: 3, runtime: 147, hue: 210 },
    { id: "mcu-black-widow", kind: "film", title: "Black Widow", date: "2021-07-09", phase: 4, runtime: 134, hue: 338 },
    { id: "mcu-black-panther", kind: "film", title: "Black Panther", date: "2018-02-16", phase: 3, runtime: 134, hue: 268 },
    { id: "mcu-homecoming", kind: "film", title: "Spider-Man : Homecoming", date: "2017-07-07", phase: 3, runtime: 133, hue: 356 },
    { id: "mcu-doctor-strange", kind: "film", title: "Doctor Strange", date: "2016-11-04", phase: 3, runtime: 115, hue: 28 },
    { id: "mcu-ragnarok", kind: "film", title: "Thor : Ragnarok", date: "2017-11-03", phase: 3, runtime: 130, hue: 282 },
    { id: "mcu-ant-man-2", kind: "film", title: "Ant-Man et la Guêpe", date: "2018-07-06", phase: 3, runtime: 118, hue: 22 },
    { id: "mcu-infinity-war", kind: "film", title: "Avengers : Infinity War", date: "2018-04-27", phase: 3, runtime: 149, hue: 276 },
    { id: "mcu-endgame", kind: "film", title: "Avengers : Endgame", date: "2019-04-26", phase: 3, runtime: 181, hue: 258 },
    // Saga du Multivers
    { id: "mcu-loki-1", kind: "serie", title: "Loki", season: 1, eps: 6, date: "2021-06-09", phase: 4, runtime: 300, hue: 95 },
    { id: "mcu-what-if-1", kind: "serie", title: "What If…?", season: 1, eps: 9, date: "2021-08-11", phase: 4, runtime: 290, hue: 60, animated: true, alt: true },
    { id: "mcu-zombies", kind: "serie", title: "Marvel Zombies", season: 1, eps: 4, date: "2025-09-24", phase: 6, runtime: 140, hue: 85, animated: true, alt: true },
    { id: "mcu-wandavision", kind: "serie", title: "WandaVision", season: 1, eps: 9, date: "2021-01-15", phase: 4, runtime: 350, hue: 345 },
    { id: "mcu-shang-chi", kind: "film", title: "Shang-Chi et la Légende des Dix Anneaux", date: "2021-09-03", phase: 4, runtime: 132, hue: 46 },
    { id: "mcu-falcon-ws", kind: "serie", title: "Falcon et le Soldat de l'Hiver", season: 1, eps: 6, date: "2021-03-19", phase: 4, runtime: 300, hue: 225 },
    { id: "mcu-ffh", kind: "film", title: "Spider-Man : Far From Home", date: "2019-07-02", phase: 3, runtime: 129, hue: 348 },
    { id: "mcu-eternals", kind: "film", title: "Les Éternels", date: "2021-11-05", phase: 4, runtime: 156, hue: 36 },
    { id: "mcu-nwh", kind: "film", title: "Spider-Man : No Way Home", date: "2021-12-17", phase: 4, runtime: 148, hue: 354 },
    { id: "mcu-mom", kind: "film", title: "Doctor Strange in the Multiverse of Madness", date: "2022-05-06", phase: 4, runtime: 126, hue: 292 },
    { id: "mcu-hawkeye", kind: "serie", title: "Hawkeye", season: 1, eps: 6, date: "2021-11-24", phase: 4, runtime: 300, hue: 290 },
    { id: "mcu-moon-knight", kind: "serie", title: "Moon Knight", season: 1, eps: 6, date: "2022-03-30", phase: 4, runtime: 280, hue: 215 },
    { id: "mcu-wakanda-forever", kind: "film", title: "Black Panther : Wakanda Forever", date: "2022-11-11", phase: 4, runtime: 161, hue: 272 },
    { id: "mcu-echo", kind: "serie", title: "Echo", season: 1, eps: 5, date: "2024-01-09", phase: 5, runtime: 225, hue: 12 },
    { id: "mcu-she-hulk", kind: "serie", title: "She-Hulk : Avocate", season: 1, eps: 9, date: "2022-08-18", phase: 4, runtime: 290, hue: 135 },
    { id: "mcu-ms-marvel", kind: "serie", title: "Miss Marvel", season: 1, eps: 6, date: "2022-06-08", phase: 4, runtime: 270, hue: 330 },
    { id: "mcu-love-thunder", kind: "film", title: "Thor : Love and Thunder", date: "2022-07-08", phase: 4, runtime: 119, hue: 314 },
    { id: "mcu-ironheart", kind: "serie", title: "Ironheart", season: 1, eps: 6, date: "2025-06-24", phase: 5, runtime: 270, hue: 5 },
    { id: "mcu-werewolf", kind: "special", title: "Werewolf by Night", date: "2022-10-07", phase: 4, runtime: 53, hue: 0 },
    { id: "mcu-gotg-holiday", kind: "special", title: "Les Gardiens de la Galaxie : Joyeuses Fêtes", date: "2022-11-25", phase: 4, runtime: 44, hue: 150 },
    { id: "mcu-quantumania", kind: "film", title: "Ant-Man et la Guêpe : Quantumania", date: "2023-02-17", phase: 5, runtime: 124, hue: 330 },
    { id: "mcu-gotg-3", kind: "film", title: "Les Gardiens de la Galaxie Vol. 3", date: "2023-05-05", phase: 5, runtime: 150, hue: 188 },
    { id: "mcu-secret-invasion", kind: "serie", title: "Secret Invasion", season: 1, eps: 6, date: "2023-06-21", phase: 5, runtime: 270, hue: 160 },
    { id: "mcu-the-marvels", kind: "film", title: "The Marvels", date: "2023-11-10", phase: 5, runtime: 105, hue: 52 },
    { id: "mcu-loki-2", kind: "serie", title: "Loki", season: 2, eps: 6, date: "2023-10-05", phase: 5, runtime: 300, hue: 88 },
    { id: "mcu-what-if-2", kind: "serie", title: "What If…?", season: 2, eps: 9, date: "2023-12-22", phase: 5, runtime: 290, hue: 55, animated: true, alt: true },
    { id: "mcu-deadpool-wolverine", kind: "film", title: "Deadpool & Wolverine", date: "2024-07-26", phase: 5, runtime: 128, hue: 356 },
    { id: "mcu-agatha", kind: "serie", title: "Agatha All Along", season: 1, eps: 9, date: "2024-09-18", phase: 5, runtime: 360, hue: 270 },
    { id: "mcu-what-if-3", kind: "serie", title: "What If…?", season: 3, eps: 8, date: "2024-12-22", phase: 5, runtime: 260, hue: 50, animated: true, alt: true },
    { id: "mcu-born-again-1", kind: "serie", title: "Daredevil : Born Again", season: 1, eps: 9, date: "2025-03-04", phase: 5, runtime: 400, hue: 355 },
    { id: "mcu-cap-4", kind: "film", title: "Captain America : Brave New World", date: "2025-02-14", phase: 5, runtime: 118, hue: 214 },
    { id: "mcu-thunderbolts", kind: "film", title: "Thunderbolts*", date: "2025-05-02", phase: 5, runtime: 127, hue: 168 },
    { id: "mcu-fantastic-four", kind: "film", title: "Les 4 Fantastiques : Premiers pas", date: "2025-07-25", phase: 6, runtime: 115, hue: 198 },
    { id: "mcu-wonder-man", kind: "serie", title: "Wonder Man", season: 1, eps: 8, date: "2026-01-27", phase: 6, runtime: 270, hue: 40 },
    { id: "mcu-born-again-2", kind: "serie", title: "Daredevil : Born Again", season: 2, eps: 8, date: "2026-03-24", phase: 6, runtime: 360, hue: 350 },
    { id: "mcu-punisher-olk", kind: "special", title: "The Punisher : One Last Kill", date: "2026-05-12", phase: 6, runtime: 60, hue: 240 },
    { id: "mcu-brand-new-day", kind: "film", title: "Spider-Man : Brand New Day", date: "2026-07-31", phase: 6, runtime: 144, hue: 350 },
    { id: "mcu-visionquest", kind: "serie", title: "VisionQuest", season: 1, eps: 8, date: "2026-10-13", phase: 6, runtime: 360, hue: 20 },
    { id: "mcu-doomsday", kind: "film", title: "Avengers : Doomsday", date: "2026-12-18", phase: 6, runtime: 149, hue: 142 },
    // Univers alternatifs, à placer où tu veux
    { id: "mcu-xmen97-1", kind: "serie", title: "X-Men '97", season: 1, eps: 10, date: "2024-03-20", phase: 5, runtime: 300, hue: 48, animated: true, alt: true },
    { id: "mcu-xmen97-2", kind: "serie", title: "X-Men '97", season: 2, eps: 9, date: "2026-07-01", phase: 6, runtime: 270, hue: 44, animated: true, alt: true },
    { id: "mcu-yfnsm-1", kind: "serie", title: "Your Friendly Neighborhood Spider-Man", season: 1, eps: 10, date: "2025-01-29", phase: 5, runtime: 250, hue: 358, animated: true, alt: true }
  ]
};

// Liste plate : chrono = position dans le tableau, release = rang par date de sortie.
const FILMS = Object.entries(CATALOG).flatMap(([saga, items]) => {
  const byDate = [...items].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).map((x) => x.id);
  const iEnd = items.findIndex((x) => x.id === "mcu-endgame");
  const iLast = items.findIndex((x) => x.id === "mcu-doomsday");
  const section = (i) => (saga !== "mcu" ? undefined : i <= iEnd ? "La saga de l'Infini" : i <= iLast ? "La saga du Multivers" : "Univers alternatifs");
  return items.map((it, i) => ({
    ...it,
    section: section(i),
    saga,
    year: Number(it.date.slice(0, 4)),
    chrono: i + 1,
    release: byDate.indexOf(it.id) + 1
  }));
});
