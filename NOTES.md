# TIDEBOUND DUEL — e3fresh builder notes

Bounty: best-card-game-20261218-0000, judged, paid 50, tutup 19 Des 07:00 WIB.
Server: ronde1 rank 6.340/9.960 skor 0,463; ronde2 e2fresh rank 4.172/10.894 skor 0,409.
Ambang Codex (rank >3.000 DAN skor <=0,47) KENA. Build saja, jangan submit dari sesi ini.

## Scoring RULES verbatim (judge criteria)

Rank by these criteria, the most important first.
1. A complete card game, shown in screenshots of the game itself: a title screen, a table with the player's hand and the opponent's, cards with readable values and suits or costs, a visible score or life total, and a win and a loss screen. An entry that is not a playable game loses to one that is.
2. Fun and depth: rules that make each hand a decision, cards that combine in more than one way, and an opponent whose choices you can read and counter.
3. Feel and polish: cards that slide, flip and snap into place, a dealt hand with weight, and a win that lands with a flourish.
4. Look and originality: cards legible at thumbnail size, a table that sets the mood, and suits or costs told apart by colour and shape, never by text alone. An entry copying an existing commercial game's names, characters, art, music or levels loses to an original one.
5. Structure: the outline shows the game's own source split into files with one clear job each, named for what they do.

Tipe penilaian: judged pairwise (AI judge, contact sheet screenshot + outline source,
1536 token/entry; cover 768x480 di atas, sisanya kecil di bawah). Bukan grade lokal angka;
tidak ada prediksi rank dari lokal.

3 penentu skor terbesar:
1. Screenshot cover satu layar: judul + meja dua hand terbaca + nilai/suit/cost kartu +
   hull & jarak dua pihak + intent lawan + target menang/ancaman kalah, terbaca di thumbnail.
2. Kedalaman yang terbaca di screenshot: intent lawan bisa di-counter (wheel suit),
   combo rantai suit sama, keputusan tiap hand (race vs tembak vs bertahan).
3. Polish/legibilitas: kartu besar kontras tinggi, suit beda warna+shape, animasi
   slide/flip/snap, layar menang/kalah jelas; struktur file satu tugas per file.

## Satu perubahan struktur e3 (Codex)
Cover satu layar pertandingan memuat dua hand terbaca + jarak/hull dua pihak + intent
lawan + target menang/ancaman kalah. Screenshot pendamping: memilih counter, memicu
combo, hasil menang/kalah. Semua file ditulis dari nol sesi ini (anti-copas); entry lama
tidak dibaca. vendor/makefun-game.ts = salinan kit apa adanya (diwajibkan RULES).

## Novel mechanic (satu baris)
Rival's next card is always face-up: counter its suit to cancel it and steal its wind,
or chain your own suit three deep to fire a combo broadside.

## Bukti build
(diisi sesudah screenshot/check/bundle/Codex)
