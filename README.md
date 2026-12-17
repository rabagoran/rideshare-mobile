# RideShare

Aplikacion web për telefon, për udhëtime të përbashkëta drejt AAB-së. Udhëtari kërkon vend, ndërsa shoferi e pranon ose e refuzon kërkesën.

- Faqja publike: <https://rideshare-mobile-inky.vercel.app>
- Kodi i aplikacionit: [`aplikacioni/`](aplikacioni/) (Next.js, NextAuth me GitHub, databazë Neon Postgres)
- Raportet javore: `java-03.md` deri te `java-14.md`

## Instalimi

Duhet Node.js 24.

```bash
git clone https://github.com/rabagoran/rideshare-mobile.git
cd rideshare-mobile/aplikacioni
npm ci
```

## Testet

```bash
npm test
```

Testet nuk kërkojnë variabla mjedisi dhe nuk e prekin Neon-in. Ato thërrasin endpoint-in real të pranimit mbi një databazë Postgres në memorie (PGlite), të krijuar nga skedarët `schema*.sql`. Simulohet vetëm sesioni i hyrjes me GitHub.

## Nisja lokale

1. Krijo `aplikacioni/.env.local` me këto variabla. Vlerat janë private dhe nuk ruhen në Git:
   - `DATABASE_URL`
   - `GITHUB_ID`
   - `GITHUB_SECRET`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` (lokalisht `http://localhost:3001`)
2. Te GitHub OAuth App, vendos si callback `http://localhost:3001/api/auth/callback/github`.
3. Në Neon SQL Editor ekzekuto me radhë `schema.sql`, `schema-java05.sql`, `schema-java09.sql`, `schema-java10.sql` dhe `schema-java11.sql`.
4. Nise aplikacionin dhe hape te <http://localhost:3001>:

```bash
npm run dev -- --port 3001
```

Versioni i prodhimit lokalisht: `npm run build`, pastaj `npm run start -- --port 3001`.

## Si provohet

1. Hyr me dy llogari GitHub në dy profile të ndara të shfletuesit. Te `/panel` zgjidh rolin: njëra shofer, tjetra udhëtar.
2. Shoferi krijon një udhëtim me një vend. Udhëtari e hap nga lista dhe kërkon vendin.
3. Shoferi e pranon kërkesën. Pas rifreskimit, të dy duhet të shohin kërkesën e pranuar dhe 0 vende.

## Publikimi

Çdo push në `main` nis testet dhe build-in në GitHub Actions dhe, veçmas, publikimin në Vercel. Vercel nuk e pret rezultatin e testeve, prandaj ato ekzekutohen lokalisht para push-it.
