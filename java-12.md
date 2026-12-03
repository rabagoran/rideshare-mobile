# RideShare — Java 12: Pranim i vlefshëm dhe vende të sakta

## Çfarë implementova

Rruga ekzistuese e pranimit u forcuar në server. ID-ja e kërkesës kontrollohet si numër dhjetor i plotë para leximit të sesionit dhe ndryshimit të të dhënave. Vetëm profili me rolin `shofer` dhe pronësia e udhëtimit mund të japë pranimin. Pranimi ruhet në një deklaratë SQL atomike që kontrollon statusin `ne_pritje`, pronarin dhe vendet, pastaj përditëson statusin dhe ul vendin bashkë. Përsëritja e të njëjtës kërkese pranuar nuk ul vendet sërish. Fallback-u pas veprimit tani kontrollon edhe pronësinë, ndaj një shofer tjetër nuk mund të marrë përgjigje `200` për një kërkesë që i përket udhëtimit tjetër.

## Kufizimet e verifikimit

Nuk përdorën llogari reale GitHub dhe nuk u ekzekutuan provat me dy sesione në Neon gjatë kësaj pune. Prandaj ID-të reale, vendet para/pas dhe përgjigjet e garës nuk njihen. Nuk u ndryshua `.env.local` dhe nuk u regjistrua sekret.

## Provat e planifikuara

### Rasti 1: Pranimi i vlefshëm

- Vendos udhëtimin fiktiv me 2 vende dhe kërkesën `K-42` në pritje.
- Si shofer pronar, prano ID-në e kërkesës nga forma ose Network.
- Prisja: vendet 1, kërkesa `pranuar`, përgjigja `200`.
- Përsërit të njëjtën ID: vendet mbeten 1 dhe përgjigja mbetet sukses.
- Rruga aktuale duhet të ruajë këtë gjendje pa ndryshim të dytë.

### Rasti 2: Refuzimi i hyrjes dhe i udhëtarit

- Nis pranim me ID format të gabuar si shofer pronar: prisja `400 · fushe`.
- Nis pranim pa sesion: prisja `401 · hyr`.
- Nis pranim me sesion udhëtari: prisja `403 · ndaluar`.
- Nis pranim si shofer jo-pronar: prisja `403 · Pranimi kërkon shoferin pronar`.
- Për këto skenarë, vendos vetëm të dhënat fiktive dhe verifiko që vendet dhe statusi nuk ndryshojnë.

### Rasti 3: Gara për vendin e fundit

- Rivendos udhëtimin fiktiv me 1 vend dhe dy kërkesa të ndryshme `K-42` dhe `K-43`.
- Dërgo dy thirrje POST nga funksioni i testit në të njëjtën kohë me `Promise.all`.
- Prisja: vetëm një kërkesë pranohet, vendet bëhen 0 dhe tjetra mbetet `ne_pritje`.
- Kontrollo gjendjen përfundimtare nga databaza, jo vetëm nga UI.
- Përsërit më vete me rend të kundërt, duke pritur një fitues të ndryshëm por vetëm një pranim.

## Verifikimi teknik

- `npm run lint`: kaloi.
- `npx tsc --noEmit`: kaloi.
- `npm run build`: nuk u përfundua në këtë ambient sepse Next.js 16 u pengua nga `EPERM` te folderët e cache-it `.next\diagnostics`/`.next\server`.
- Provat manuale me Neon, dy sesione dhe gara reale nuk u kryen, ndaj nuk i paraqes si rezultate të konfirmuara.

## Skedarët kryesorë

- `aplikacioni/src/lib/kerkesa.ts`: kontrolli i sesionit, pronësisë, statusit, vendeve dhe përditësimi atomik.
- `aplikacioni/src/app/api/kerkesat/[id]/prano/route.ts`: validimi i formatit të ID-së dhe kodet 400/401/403/409/200.
- `aplikacioni/src/components/ShoferiLive.tsx`: mesazhi i kthimit të serverit dhe shteti i butonit gjatë veprimit.
- `aplikacioni/schema-java10.sql`: kërkesat dhe lidhet me udhëtimet ekzistuese.
- `java-12.md`: ky raport.

## Çfarë mbetet

Duhet ekzekutimi i tri rasteve reale me dy llogari në Neon dhe regjistrimi i ID-ve, përgjigjeve, vendeve para/pas dhe gjendjes përfundimtare nga databaza. Duhet gjithashtu një screenshot ose regjistrim i vetëm një rezultati të pranuar kur vendet shkojnë në 0.

## Ndihma nga AI (Artificial Intelligence — inteligjencë artificiale)

Përdora AI për të forcuar validimin e ID-së, përgjigjen e API-së dhe fallback-un e pronësisë në kodin ekzistues. Verifikova lint-in dhe type-check-un. Provat manuale dhe gara reale në Neon nuk u kryen.
