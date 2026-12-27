# Dars Yawmi: sådan bygges den videre

Appen ligger i `dars/` og kører på https://portfolio.sinanp.dk/dars/. Alt i `dars/data`, `dars/w`, `dars/fonts` og `dars/sw.js` er lavet af programmerne her. Ret i kilderne, ikke i de færdige filer.

## Hvad ligger hvor

- `indhold/`: teksterne. Ord og vendinger står i `ord.txt`, `bro.txt`, `fiqh.txt` og `snak.txt`. Lektionerne er `nahw*`, `sarf*` og `bal*`, læsestykkerne `laes.txt`. `vej.txt` er de tre niveauer og deres emner, `dyb*.txt` er den anden forklaring til hver lektion og de svære opgaver, og `glos*.txt` er eksemplerne ord for ord, præcis én glose til hvert ord.
- `byg/`: programmerne, der laver appens filer, og prøverne i `byg/test/`.
- `kontrol/`: programmerne, der slår hvert citat op i kilden.

Et ord er én linje: `id | arabisk | dansk | eksempel med [ordet] i klammer | oversættelse | kilde | note`. Kilden er `Q28:23` for Koranen, `B6224` for al-Bukhārī (M, D, T, N og I for de andre fem, A for al-Adab al-Mufrad), `jaw:1/10` for bind og side i en bog og `own` for en øvesætning. Et id må aldrig ændres, når det først er lagt op, for fremgangen hænger på det.

## Niveauer, prøver og point

`vej.txt` bestemmer rækkefølgen. En linje er `id | område | navn | lektioner, sæt og tekster | åbner efter | beskrivelse`. Hver lektion, hvert sæt og hver tekst skal stå præcis ét sted. Reglerne ligger i `js/vej.js`: en prøve er bestået ved 80 %, en bestået niveauprøve tæller for alle emner på niveauet, og et læringsmål er mestret fra 80 af 100. Resultaterne ligger i fremgangen som `p:a1` eller `p:A` og mestringen som `m:n01`.

I `dyb*.txt` begynder hver forklaring med `@dyb` og lektionens id. `@a` er et afsnit, `@t` et skridt, `@v` et gennemgået eksempel (`arabisk | dansk | kilde | gennemgang`) og `@f` den typiske fejl. En opgave med `?2` eller `?3` er sværere. Et forkert svar kan få sin egen grund: `svar :: hvorfor ikke`.

## Kildernes sider

Et tryk på en kilde åbner selve siden med citatet markeret. `kontrol/kildesider.py` finder siden på shamela.ws, og `kildefil.py` skriver siderne til `data/kilde/`. De ligger i et lager for sig selv (`dars-kilde`) og bliver kun hentet igen, når de er ændret.

## Hent det frem på en ny maskine

Programmerne regner med disse steder:

```
git clone https://github.com/sinan-polat/sinan-polat.github.io /home/claude/sinan-polat.github.io
python3 /home/claude/sinan-polat.github.io/dars/_kilde/byg/gem.py hent
```

Kildebøgerne er for store til at ligge her. De hentes igen til `/home/claude/src`: OpenITI (listen står i `kontrol/ids1.txt`, hentes med `dl.py`), Tashkeela (til vokalerne) og Koran- og hadith-teksterne fra `quran-api` og `hadith-api` af fawazahmed0.

## Byg og læg op

1. `python3 build.py` bygger data og stopper, hvis ét citat ikke findes ordret i sin kilde.
2. `python3 drill.py` laver øvelserne i Træn. `python3 ../work/kildesider.py` finder siden til nye bogcitater, og `python3 kildefil.py` skriver kildernes sider. Kør altid `kildefil.py` efter `build.py`.
3. `python3 widget.py` laver widgettens ord i `dars/w`. Kør den hver gang, der er ændret i ordene.
4. `python3 udgiv.py` giver udgaven et nyt nummer og en ny filliste til brug uden net.
5. Start `python3 -m http.server 8080` i repoet, og kør `test/niv.py` (låse og prøver), `test/udd.py` (forklaringer), `test/kilder.py` (hvert citat på sin side), `test/flow.py`, `test/kort.py` og `test/widget-link.py`.
6. `python3 gem.py` lægger de rettede kilder tilbage i denne mappe. Læg kun `dars/` op, aldrig med `--force`.

En telefon, der har appen, henter selv den nye udgave, næste gang den åbnes.

## Widgetten »Dagens ord«

Den ligger som et privat artifact i Sinans Claude, ikke her. Den henter ordene fra `dars/w`, så nye ord kommer med uden en ny widget. Reglen for dagens ord står to steder og skal være ens: `dagensOrd` i `js/app.js` og `ordTil` i widgetten. Bogstavernes former ligger i widgettens kode i den rækkefølge, som `byg/glyffer.txt` holder fast. Slet derfor aldrig den fil.

## Fremgang og daglig besked

Adressen til Supabase-funktionen står i `js/lager.js` (API). Funktionen og nøglerne ligger i Supabase og må ikke skrives i repoet. En profil er kun en kode på 16 tegn uden navn. Slet ingen profiler: de rummer rigtig fremgang.
