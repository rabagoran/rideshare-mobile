import { Suspense } from "react";
import Link from "next/link";
import KartaUdhetimi from "@/components/KartaUdhetimi";
import { lexoUdhetimet, type Udhetim } from "@/lib/udhetimet";
import { lexoGjendjenEPreferimeve } from "@/lib/preferimet";
import RifreskoUdhetimet from "@/components/RifreskoUdhetimet";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <main>
      <h1>RideShare · Udhëtimet për AAB</h1>
      <p><Link href="/panel">Hyr / Paneli im</Link></p>
      <p>Burimi: Neon · të dhëna fiktive për ushtrime</p>
      <Suspense fallback={<p role="status">Po ngarkohen udhëtimet…</p>}>
        <ListaUdhetimesh />
      </Suspense>
    </main>
  );
}

async function ListaUdhetimesh() {
  let udhetimet: Udhetim[];
  let preferimet: Awaited<ReturnType<typeof lexoGjendjenEPreferimeve>>;

  try {
    [udhetimet, preferimet] = await Promise.all([
      lexoUdhetimet(),
      lexoGjendjenEPreferimeve().catch(() => ({
        perdoruesiKycur: false,
        udhetimet: [],
        numer: 0,
      })),
    ]);
  } catch {
    return (
      <>
        <p role="alert">Nuk u lidhëm me databazën. Provo përsëri.</p>
        <Link className="action" href="/">Provo përsëri</Link>
      </>
    );
  }

  return (
    <>
      <RifreskoUdhetimet gjendjaFillestare={JSON.stringify(udhetimet.map(({ id, vende, ora }) => [id, vende, ora]))} />
      {udhetimet.length === 0 ? (
        <p>Nuk ka udhëtime për momentin.</p>
      ) : (
        <div className="trip-list">
          {udhetimet.map((udhetim) => (
            <KartaUdhetimi key={udhetim.id} udhetim={udhetim}
              iRuajtur={preferimet.udhetimet.includes(udhetim.id)} numerPreferimesh={preferimet.numer}
              perdoruesiKycur={preferimet.perdoruesiKycur} />
          ))}
        </div>
      )}
    </>
  );
}
