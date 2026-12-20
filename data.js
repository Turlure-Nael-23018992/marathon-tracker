// Catalogue intégré. Pour ajouter une saga : ajoute-la dans SAGAS puis ses films dans FILMS.
// release = ordre de sortie, chrono = ordre chronologique de l'histoire (inspiré de l'ordre Disney+).
const SAGAS = [
  { id: "mcu", name: "Marvel Cinematic Universe", short: "MCU" }
];

const FILMS = [
  // Phase 1
  { id: "mcu-iron-man", saga: "mcu", title: "Iron Man", year: 2008, phase: 1, release: 1, chrono: 3 },
  { id: "mcu-hulk", saga: "mcu", title: "L'Incroyable Hulk", year: 2008, phase: 1, release: 2, chrono: 5 },
  { id: "mcu-iron-man-2", saga: "mcu", title: "Iron Man 2", year: 2010, phase: 1, release: 3, chrono: 4 },
  { id: "mcu-thor", saga: "mcu", title: "Thor", year: 2011, phase: 1, release: 4, chrono: 6 },
  { id: "mcu-cap-1", saga: "mcu", title: "Captain America : First Avenger", year: 2011, phase: 1, release: 5, chrono: 1 },
  { id: "mcu-avengers", saga: "mcu", title: "Avengers", year: 2012, phase: 1, release: 6, chrono: 7 },
  // Phase 2
  { id: "mcu-iron-man-3", saga: "mcu", title: "Iron Man 3", year: 2013, phase: 2, release: 7, chrono: 9 },
  { id: "mcu-thor-2", saga: "mcu", title: "Thor : Le Monde des ténèbres", year: 2013, phase: 2, release: 8, chrono: 8 },
  { id: "mcu-cap-2", saga: "mcu", title: "Captain America : Le Soldat de l'hiver", year: 2014, phase: 2, release: 9, chrono: 10 },
  { id: "mcu-gotg", saga: "mcu", title: "Les Gardiens de la Galaxie", year: 2014, phase: 2, release: 10, chrono: 11 },
  { id: "mcu-ultron", saga: "mcu", title: "Avengers : L'Ère d'Ultron", year: 2015, phase: 2, release: 11, chrono: 13 },
  { id: "mcu-ant-man", saga: "mcu", title: "Ant-Man", year: 2015, phase: 2, release: 12, chrono: 14 },
  // Phase 3
  { id: "mcu-civil-war", saga: "mcu", title: "Captain America : Civil War", year: 2016, phase: 3, release: 13, chrono: 15 },
  { id: "mcu-doctor-strange", saga: "mcu", title: "Doctor Strange", year: 2016, phase: 3, release: 14, chrono: 19 },
  { id: "mcu-gotg-2", saga: "mcu", title: "Les Gardiens de la Galaxie Vol. 2", year: 2017, phase: 3, release: 15, chrono: 12 },
  { id: "mcu-homecoming", saga: "mcu", title: "Spider-Man : Homecoming", year: 2017, phase: 3, release: 16, chrono: 18 },
  { id: "mcu-ragnarok", saga: "mcu", title: "Thor : Ragnarok", year: 2017, phase: 3, release: 17, chrono: 20 },
  { id: "mcu-black-panther", saga: "mcu", title: "Black Panther", year: 2018, phase: 3, release: 18, chrono: 17 },
  { id: "mcu-infinity-war", saga: "mcu", title: "Avengers : Infinity War", year: 2018, phase: 3, release: 19, chrono: 22 },
  { id: "mcu-ant-man-2", saga: "mcu", title: "Ant-Man et la Guêpe", year: 2018, phase: 3, release: 20, chrono: 21 },
  { id: "mcu-captain-marvel", saga: "mcu", title: "Captain Marvel", year: 2019, phase: 3, release: 21, chrono: 2 },
  { id: "mcu-endgame", saga: "mcu", title: "Avengers : Endgame", year: 2019, phase: 3, release: 22, chrono: 23 },
  { id: "mcu-ffh", saga: "mcu", title: "Spider-Man : Far From Home", year: 2019, phase: 3, release: 23, chrono: 25 },
  // Phase 4
  { id: "mcu-black-widow", saga: "mcu", title: "Black Widow", year: 2021, phase: 4, release: 24, chrono: 16 },
  { id: "mcu-shang-chi", saga: "mcu", title: "Shang-Chi et la Légende des Dix Anneaux", year: 2021, phase: 4, release: 25, chrono: 24 },
  { id: "mcu-eternals", saga: "mcu", title: "Les Éternels", year: 2021, phase: 4, release: 26, chrono: 26 },
  { id: "mcu-nwh", saga: "mcu", title: "Spider-Man : No Way Home", year: 2021, phase: 4, release: 27, chrono: 27 },
  { id: "mcu-mom", saga: "mcu", title: "Doctor Strange in the Multiverse of Madness", year: 2022, phase: 4, release: 28, chrono: 28 },
  { id: "mcu-love-thunder", saga: "mcu", title: "Thor : Love and Thunder", year: 2022, phase: 4, release: 29, chrono: 29 },
  { id: "mcu-wakanda-forever", saga: "mcu", title: "Black Panther : Wakanda Forever", year: 2022, phase: 4, release: 30, chrono: 30 },
  // Phase 5
  { id: "mcu-quantumania", saga: "mcu", title: "Ant-Man et la Guêpe : Quantumania", year: 2023, phase: 5, release: 31, chrono: 31 },
  { id: "mcu-gotg-3", saga: "mcu", title: "Les Gardiens de la Galaxie Vol. 3", year: 2023, phase: 5, release: 32, chrono: 32 },
  { id: "mcu-the-marvels", saga: "mcu", title: "The Marvels", year: 2023, phase: 5, release: 33, chrono: 33 },
  { id: "mcu-deadpool-wolverine", saga: "mcu", title: "Deadpool & Wolverine", year: 2024, phase: 5, release: 34, chrono: 34 },
  { id: "mcu-cap-4", saga: "mcu", title: "Captain America : Brave New World", year: 2025, phase: 5, release: 35, chrono: 35 },
  { id: "mcu-thunderbolts", saga: "mcu", title: "Thunderbolts*", year: 2025, phase: 5, release: 36, chrono: 36 },
  // Phase 6
  { id: "mcu-fantastic-four", saga: "mcu", title: "Les 4 Fantastiques : Premiers pas", year: 2025, phase: 6, release: 37, chrono: 37 },
  { id: "mcu-brand-new-day", saga: "mcu", title: "Spider-Man : Brand New Day", year: 2026, phase: 6, release: 38, chrono: 38 },
  { id: "mcu-doomsday", saga: "mcu", title: "Avengers : Doomsday", year: 2026, phase: 6, release: 39, chrono: 39 }
];
