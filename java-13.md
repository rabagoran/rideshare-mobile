# RideShare · Java 13: matjet Lighthouse

## Pika e nisjes

- Faqja: lista kryesore `/`, me udhëtime fiktive nga Neon, pa hyrje në llogari. Adresa e matjes: `http://localhost:3187/`.
- Commit-i para ndryshimit: `c235122`. Commit-i pas ndryshimit: `3fd83b5`.
- Problemi i vëzhguar: serveri priste leximet nga Neon para se të dërgonte HTML-në, prandaj edhe titulli dilte vonë.
- Metrika: Largest Contentful Paint (LCP), në sekonda. Elementi i matur nga Lighthouse: titulli `<h1>` „RideShare · Udhëtimet për AAB“.
- Nisja: `next build` dhe `next start`, njësoj për të dy versionet, në të njëjtin kompjuter dhe port.

## Matjet Lighthouse

Kushtet: Lighthouse 13.8.0 nga rreshti i komandës (jo nga skeda në DevTools), Chrome 158 headless, Navigation · Mobile · Performance, ekran 412 × 823, rrjet dhe CPU të simuluara me vlerat standarde (RTT 150 ms, 1,6 Mbps, CPU 4×). Cache-i dhe storage u pastruan para çdo auditimi. Para matjeve faqja u hap pak herë, që databaza të mos ishte në gjendje të fjetur.

| Versioni | Commit | Metrika / njësia | Matja 1 | Matja 2 | Matja 3 | Mediana |
| --- | --- | --- | --- | --- | --- | --- |
| Para | `c235122` | LCP / s | 1,10 | 1,09 | 0,67 | **1,09** |
| Pas | `3fd83b5` | LCP / s | 0,96 | 0,93 | 0,94 | **0,94** |

Vlera ndihmëse nga të njëjtat raporte:

| Versioni | Përgjigjja e serverit / ms | CLS |
| --- | --- | --- |
| Para | 436, 404, 388 (mediana 404) | 0, 0, 0 |
| Pas | 54, 23, 27 (mediana 27) | 0, 0, 0 |

Raportet e matjeve që dhanë medianën: [para, matja 2](java-13-provat/lighthouse-para-matja2.html) dhe [pas, matja 3](java-13-provat/lighthouse-pas-matja3.html).

## Ndryshimi

- Çfarë ndryshova dhe në cilin skedar: vetëm `aplikacioni/src/app/page.tsx`. Titulli dërgohet menjëherë, ndërsa lista vjen brenda `Suspense` me tekstin „Po ngarkohen udhëtimet…“. Udhëtimet dhe preferimet lexohen njëkohësisht me `Promise.all`.
- Çfarë tregojnë matjet: mediana e LCP u ul me rreth 0,15 s, nga 1,09 s në 0,94 s.
- Luhatja: matja 3 para ndryshimit (0,67 s) ishte më e shpejtë se të gjitha matjet pas tij. Me vetëm tri matje, përmirësimi i LCP-së nuk është i sigurt. Ulja e kohës së përgjigjes së serverit është e qartë në të tria matjet.
- Kufizimi: LCP mat titullin, jo listën. Matjet nuk dëshmojnë se vetë udhëtimet shfaqen më shpejt.
- Paralajmërimet: Lighthouse njoftoi në të gjitha auditimet se faqja nuk përfundoi ngarkimin brenda kufirit dhe rezultatet mund të jenë të paplota. Shkaku i mundshëm është se lista kontrollon `/api/udhetimet` çdo 4 sekonda, kështu që rrjeti nuk qetësohet. Në disa auditime njoftoi edhe se CPU-ja ishte më e ngadaltë se sa pritet.

Veçmas, në commit-in `751a28e`, shtova refuzimin automatik të kërkesave në pritje kur mbarojnë vendet. Ky commit nuk hyn në matjet e mësipërme.

## Rasti 1 · Lista mbërrin më shpejt

- Filtri që provova dhe detajet që u hapën: aplikacioni nuk ka ende filtër sipas qytetit, prandaj filtri nuk u provua. Nga lista u hap udhëtimi 1 (Prishtinë – AAB) 3 herë nga 3 në versionin para dhe 3 nga 3 në versionin përfundimtar.
- Në një provë tjetër, një klikim te udhëtimi fiktiv nuk i hapi detajet brenda 3 sekondave. Nuk u përsërit në gjashtë provat e mësipërme dhe shkaku nuk u gjet.

## Rasti 2 · Pamja mbetet e qëndrueshme

- Pamja në telefon: CLS ishte 0 në të gjashtë auditimet, pra Lighthouse nuk regjistroi lëvizje të faqes. [Pamja e listës pas ndryshimit](java-13-provat/lista-pas.png).

## Rasti 3 · Optimizimi ruan saktësinë

Prova u bë në versionin përfundimtar (`751a28e`), në server lokal me databazën Neon. U përdorën katër llogari fiktive me sesione testuese lokale, jo hyrje reale me GitHub. Kërkesat u dërguan te API-ja me skript. Udhëtimi fiktiv ishte Gjilan → AAB, 08:00, me 1 vend.

| Veprimi | Rezultati | Vende |
| --- | --- | --- |
| Genti dhe Ana dërgojnë kërkesë | të dyja në pritje | 1 |
| Genti e dërgon sërish | kthehet e njëjta kërkesë K-1 | 1 |
| Genti (udhëtar) provon ta pranojë | 403 | 1 |
| Një shofer tjetër provon ta pranojë | 403 | 1 |
| Elira (pronare) pranon K-1 | 200, e pranuar | 0 |
| Elira pranon sërish K-1 | 200, pa ulje të dytë | 0 |
| Elira provon të pranojë kërkesën e Anës | 409, ishte refuzuar automatikisht | 0 |

- Pas hapjes së re të paneleve, [shoferi](java-13-provat/shoferi-pas-pranimit.png) dhe [udhëtari](java-13-provat/udhetari-pas-pranimit.png) shohin kërkesën e pranuar dhe 0 vende.
- Privatësia: Genti dhe Ana panë vetëm kërkesën e vet. Shoferi tjetër nuk pa asnjë. Ana nuk mundi ta hapte njoftimin e Gentit. Pa hyrje, dërgimi ktheu 401.
- Njoftimet: Genti mori njoftimin e pranimit, Ana njoftimin e refuzimit sepse nuk kishte vende.
- Pas provës, udhëtimi dhe llogaritë fiktive u fshinë nga databaza.
- Çfarë mbeti pa provuar: hyrja me dy llogari reale GitHub, prova në telefon fizik dhe dy pranime njëkohësisht për vendin e fundit.

## Verifikimi teknik

- `npm run lint`, `npx tsc --noEmit` dhe `npm run build`: kaluan.
- Në Neon u shtua kolona `kerkesat.arsye_refuzimi`, që përdoret nga versioni i ri (`aplikacioni/schema-java10.sql`).

## Ndihma nga AI (Artificial Intelligence — inteligjencë artificiale)

Përdora AI (Claude Code) për të kontrolluar kodin, për të ekzekutuar auditimet Lighthouse dhe provën e rezervimit me skripte, dhe për të shkruar këtë raport. Vlerat janë nga ekzekutime reale.

## Dorëzimi

- Lidhja e Issue-t, pasi ta hapësh: plotësohet pas dërgimit të formularit.
- Çfarë korrigjova, nëse kërkoi korrigjim kontrolli: ende nuk ka përgjigje nga kontrolli.
