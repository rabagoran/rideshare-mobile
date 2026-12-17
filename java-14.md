# RideShare — Java 14

## Çfarë ndërtova

Nga Java 13 shtova teste automatike për pranimin e kërkesës, një kontroll në GitHub Actions dhe README me udhëzimet e nisjes. Deri tani pranimin e provoja me skripte të njëhershme, prandaj një ndryshim i mëvonshëm mund ta prishte pa u vënë re. Logjika e aplikacionit nuk ndryshoi këtë javë.

Commit-i fillestar: `e7997e9`. Skriptet në fillim: `dev`, `build`, `start`, `lint`. U shtua `test`.

## Prova 1 — Testet dhe ndërtimi

- Skedari i testit: [`aplikacioni/tests/pranim.test.mjs`](aplikacioni/tests/pranim.test.mjs), me përgatitjen te [`ndihma.mjs`](aplikacioni/tests/ndihma.mjs).
- Komanda, nga dosja `aplikacioni/`: `npm test`. Rezultati: 4 teste kaluan, 0 dështuan.
- Commit-i i testuar: `c476d0b0b156fcab8465c325884be65541409fdf`.
- `npm run build`: kaloi. Kaluan edhe `npm run lint` dhe `npx tsc --noEmit`.

Të gjitha rastet përdorin U7 (Gjilan → AAB, shofer Dritoni) me 1 vend, K1 të Blertës dhe K2 të Artës në pritje.

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real pas rileximit | Niveli i provës |
| --- | --- | --- | --- | --- |
| 1 · Pranimi i vlefshëm | 1 vend, K2 në pritje. Dritoni pranon K2. | 200, K2 e pranuar, 0 vende | 200, K2 e pranuar, 0 vende | Integrim me databazë në memorie |
| 2 · Vendi i fundit është zënë | Dritoni pranon K1, pastaj provon K2. | 409, K2 nuk pranohet, 0 vende | 409, K2 e refuzuar me arsyen `pa_vende`, 0 vende | Integrim me databazë në memorie |
| 2b · E njëjta, me K2 ende në pritje | 0 vende të vendosura drejtpërdrejt në databazë. Dritoni provon K2. | 409, K2 në pritje, 0 vende | 409, K2 në pritje, 0 vende | Integrim me databazë në memorie |
| 3 · Shoferi tjetër nuk ka leje | Beni, shofer i U9, provon të pranojë K2 në U7. | 403, K2 në pritje, 1 vend | 403, K2 në pritje, 1 vend | Integrim me databazë në memorie |

**Dallimi te rasti 2.** Ushtrimi pret që K2 të mbetet në pritje. Në aplikacionin tim, që nga Java 13, kërkesat e tjera refuzohen automatikisht kur zihet vendi i fundit, që udhëtari të marrë përgjigje. Prandaj shtova rastin 2b, që provon edhe gjendjen e kërkuar nga ushtrimi.

**Çfarë është reale dhe çfarë simulohet.** Testi thërret endpoint-in real `POST /api/kerkesat/[id]/prano` dhe SQL-në reale, mbi një Postgres në memorie (PGlite) të krijuar nga skedarët `schema*.sql`. Simulohet sesioni i hyrjes me GitHub dhe zëvendësohet lidhja me Neon-in. Neon-i nuk preket nga testet.

**Gabimi i përkohshëm.** Te `aplikacioni/src/lib/kerkesa.ts` ndryshova `vende = u.vende - 1` në `vende = u.vende`, vetëm lokalisht. Pritshmëritë nuk i preka.

| Testi | Pritej | Ndodhi |
| --- | --- | --- |
| Rasti 1 | 0 vende | 1 vend, dështoi |
| Rasti 2 | 409 për K2 | 200, dështoi: u pranuan dy kërkesa për një vend |
| Rastet 2b dhe 3 | 409 dhe 403 | kaluan, sepse nuk varen nga zbritja |

Pasi e riktheva kodin, ritestimi dha 4 nga 4 teste të kaluara. Varianti me gabim nuk u bë commit.

**Kontrolli para publikimit.** Vendimi ishte manual: testet dhe build-i kaluan lokalisht para push-it. I njëjti commit kaloi pastaj `npm ci`, `npm test` dhe `npm run build` në [GitHub Actions](https://github.com/rabagoran/rideshare-mobile/actions/runs/50081574035). Vercel publikon me çdo push në `main` dhe nuk e pret rezultatin e Actions.

## Prova 2 — Demonstrimi publik

- Adresa publike: <https://rideshare-mobile-inky.vercel.app>
- Commit-i i publikuar në kohën e kontrollit: `c476d0b0b156fcab8465c325884be65541409fdf`, i njëjti që kaloi testet. E krahasova me burimin e deployment-it në Vercel.
- Kontrolli pa hyrje, 17.12.2026, me kërkesa HTTP nga kompjuteri: `/`, `/panel`, `/udhetimi/1` dhe `/api/udhetimet` kthyen 200. Pranimi i një kërkese pa hyrje ktheu 401.

**Prova në telefon me dy sesione: ende nuk është bërë.**

| Çfarë regjistrohet | Vlera |
| --- | --- |
| Pajisja dhe shfletuesi | ende pa u provuar |
| Data dhe ora | ende pa u provuar |
| Pamja e udhëtarit pas rifreskimit | ende pa u provuar |
| Pamja e shoferit pas rifreskimit | ende pa u provuar |

## Prova 3 — Udhëzimet në README

- Udhëzimet: [`README.md`](README.md). Projekti Next.js është te `aplikacioni/`.
- Instalimi: `npm ci`. Testet: `npm test`. Nisja: `npm run dev -- --port 3001`.
- Variablat: `DATABASE_URL`, `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`. Vlerat janë vetëm te `.env.local` dhe në Vercel; asnjë skedar `.env` nuk është në Git.

## Kufizimet dhe hapi i ardhshëm

- Prova në telefon me dy llogari reale GitHub nuk është bërë. Do ta bëj me një udhëtim fiktiv me një vend: kërkesë nga njëra llogari, pranim nga tjetra, pastaj rifreskim në të dyja.
- Dy pranime njëkohësisht për vendin e fundit nuk janë provuar. Databaza në memorie ka vetëm një lidhje, prandaj do të duhej një degë e veçantë prove në Neon.
- Testet mbulojnë vetëm pranimin, jo refuzimin, njoftimet ose ndërfaqen.
- Vercel mund të publikojë edhe kur testet dështojnë në Actions. Hapi i ardhshëm është që publikimi ta presë kontrollin.

## Përdorimi i AI

Përdora AI (Claude Code) për të shkruar testet, konfigurimin e Actions, README-në dhe këtë raport, si dhe për të ekzekutuar komandat dhe kontrollin e faqes publike. Rezultatet janë nga ekzekutime reale. Kontrolli im vetjak është prova në telefon, që mbetet për t'u bërë.
