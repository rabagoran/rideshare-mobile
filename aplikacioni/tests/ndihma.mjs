// Mjedisi i provës: kodi real i serverit, me databazë Postgres në memorie (PGlite).
// Databaza Neon nuk preket. Vetëm sesioni i hyrjes GitHub simulohet.
import { registerHooks } from "node:module";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

process.env.DATABASE_URL = "postgres://prove:prove@localhost/vetem-prove";

const rrenja = new URL("../", import.meta.url);
const gjendja = (globalThis.__prova = { db: null, sesioni: null });

const zevendesimet = {
  "server-only": "export {};",
  "next-auth": "export const getServerSession = async () => globalThis.__prova.sesioni;",
  "next-auth/providers/github": "export default (opsionet) => ({ id: 'github', ...opsionet });",
  "@neondatabase/serverless": `
    export const neon = () => async (pjeset, ...vlerat) => {
      const teksti = pjeset.reduce((sql, pjesa, i) => sql + "$" + i + pjesa);
      return (await globalThis.__prova.db.query(teksti, vlerat)).rows;
    };`,
};

registerHooks({
  resolve(emri, konteksti, vazhdo) {
    if (Object.hasOwn(zevendesimet, emri)) {
      return { url: "data:text/javascript," + encodeURIComponent(zevendesimet[emri]), shortCircuit: true };
    }
    const ngaProjekti = konteksti.parentURL?.startsWith(new URL("src/", rrenja).href);
    if (emri.startsWith("@/")) return vazhdo(new URL(`src/${emri.slice(2)}.ts`, rrenja).href, konteksti);
    if (ngaProjekti && emri.startsWith("./")) return vazhdo(`${emri}.ts`, konteksti);
    return vazhdo(emri, konteksti);
  },
});

const { POST } = await import(new URL("src/app/api/kerkesat/[id]/prano/route.ts", rrenja).href);

export const DRITONI = "101";
export const BENI = "102";
export const ARTA = "201";
export const BLERTA = "202";

/** Databazë e re: U7 i Dritonit me 1 vend, U9 i Benit, K1 (Blerta) dhe K2 (Arta) në pritje. */
export async function pergatit() {
  await gjendja.db?.close();
  gjendja.db = new PGlite();
  for (const skema of ["schema", "schema-java05", "schema-java10", "schema-java11"]) {
    await gjendja.db.exec(await readFile(new URL(`${skema}.sql`, rrenja), "utf8"));
  }
  await gjendja.db.exec(`
    INSERT INTO profilet (github_id, emri, roli) VALUES
      ('${DRITONI}', 'Dritoni', 'shofer'), ('${BENI}', 'Beni', 'shofer'),
      ('${ARTA}', 'Arta', 'udhetar'), ('${BLERTA}', 'Blerta', 'udhetar');
    INSERT INTO udhetimet (id, nisja, destinacioni, ora, vendtakimi, vende, shofer_id) VALUES
      ('U7', 'Gjilan', 'AAB', '08:00', 'Stacioni', 1, '${DRITONI}'),
      ('U9', 'Ferizaj', 'AAB', '08:00', 'Stacioni', 1, '${BENI}');
    INSERT INTO kerkesat (id, udhetim_id, udhetar_id, emri) VALUES
      (1, 'U7', '${BLERTA}', 'Blerta'), (2, 'U7', '${ARTA}', 'Arta');
  `);
}

export const sql = (teksti) => gjendja.db.exec(teksti);

export async function mbyll() {
  await gjendja.db?.close();
  gjendja.db = null;
}

/** Thërret endpoint-in real POST /api/kerkesat/[id]/prano dhe kthen kodin HTTP. */
export async function prano(kerkesaId, perdoruesi) {
  gjendja.sesioni = perdoruesi ? { user: { id: perdoruesi, name: "Prove" } } : null;
  const kerkesa = new Request("http://localhost/api/kerkesat/prano", { method: "POST" });
  const pergjigjja = await POST(kerkesa, { params: Promise.resolve({ id: String(kerkesaId) }) });
  return pergjigjja.status;
}

/** Rilexon gjendjen nga databaza pas veprimit. */
export async function rilexo(kerkesaId) {
  const { rows } = await gjendja.db.query(
    `SELECT k.status, k.arsye_refuzimi, u.vende
     FROM kerkesat k JOIN udhetimet u ON u.id = k.udhetim_id WHERE k.id = $1`,
    [kerkesaId],
  );
  return rows[0];
}
