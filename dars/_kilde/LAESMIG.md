# Dars Yawmi: sådan bygges den videre

Appen ligger i `dars/` og kører på https://portfolio.sinanp.dk/dars/. Alt i `dars/data`, `dars/w`, `dars/fonts` og `dars/sw.js` er lavet af programmerne her. Ret i kilderne, ikke i de færdige filer.

## Hvad ligger hvor

- `indhold/`: teksterne. Ord og vendinger står i `ord.txt`, `bro.txt`, `fiqh.txt` og `snak.txt`. Lektionerne er `nahw*`, `sarf*` og `bal*`, læsestykkerne `laes.txt`.
- `byg/`: programmerne, der laver appens filer, og prøverne i `byg/test/`.
- `kontrol/`: programmerne, der slår hvert citat op i kilden.

Et ord er én linje: `id | arabisk | dansk | eksempel med [ordet] i klammer | oversættelse | kilde | note`. Kilden er `Q28:23` for Koranen, `B6224` for al-Bukhārī (M, D, T, N og I for de andre fem, A for al-Adab al-Mufrad), `jaw:1/10` for bind og side i en bog og `own` for en øvesætning. Et id må aldrig ændres, når det først er lagt op, for fremgangen hænger på det.

## Hent det frem på en ny maskine

Programmerne regner med disse steder:

```
git clone https://github.com/sinan-polat/sinan-polat.github.io /home/claude/sinan-polat.github.io
python3 /home/claude/sinan-polat.github.io/dars/_kilde/byg/gem.py hent
```

Kildebøgerne er for store til at ligge her. De hentes igen til `/home/claude/src`: OpenITI (listen står i `kontrol/ids1.txt`, hentes med `dl.py`), Tashkeela (til vokalerne) og Koran- og hadith-teksterne fra `quran-api` og `hadith-api` af fawazahmed0.

## Byg og læg op

1. `python3 build.py` bygger data og stopper, hvis ét citat ikke findes ordret i sin kilde.
2. `python3 widget.py` laver widgettens ord i `dars/w`. Kør den hver gang, der er ændret i ordene.
3. `python3 udgiv.py` giver udgaven et nyt nummer og en ny filliste til brug uden net.
4. Start `python3 -m http.server 8080` i repoet, og kør `test/alle.py`, `test/flow.py`, `test/kort.py` og `test/widget-link.py`.
5. `python3 gem.py` lægger de rettede kilder tilbage i denne mappe. Læg kun `dars/` op, aldrig med `--force`.

En telefon, der har appen, henter selv den nye udgave, næste gang den åbnes.

## Widgetten »Dagens ord«

Den ligger som et privat artifact i Sinans Claude, ikke her. Den henter ordene fra `dars/w`, så nye ord kommer med uden en ny widget. Reglen for dagens ord står to steder og skal være ens: `dagensOrd` i `js/app.js` og `ordTil` i widgetten. Bogstavernes former ligger i widgettens kode i den rækkefølge, som `byg/glyffer.txt` holder fast. Slet derfor aldrig den fil.

## Fremgang og daglig besked

Adressen til Supabase-funktionen står i `js/lager.js` (API). Funktionen og nøglerne ligger i Supabase og må ikke skrives i repoet. En profil er kun en kode på 16 tegn uden navn. Slet ingen profiler: de rummer rigtig fremgang.
