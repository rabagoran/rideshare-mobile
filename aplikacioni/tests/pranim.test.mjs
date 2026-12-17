import test, { after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { BENI, DRITONI, mbyll, pergatit, prano, rilexo, sql } from "./ndihma.mjs";

beforeEach(pergatit);
after(mbyll);

test("rasti 1: pranimi i vlefshëm konsumon një vend", async () => {
  assert.equal(await prano(2, DRITONI), 200);

  const k2 = await rilexo(2);
  assert.equal(k2.status, "pranuar");
  assert.equal(k2.vende, 0, "vendet e lira pas pranimit");
});

test("rasti 2: vendi i fundit është zënë, K2 kthen 409", async () => {
  assert.equal(await prano(1, DRITONI), 200);
  assert.equal(await prano(2, DRITONI), 409);

  assert.equal((await rilexo(1)).status, "pranuar");
  // Që nga Java 13, kërkesat e mbetura refuzohen vetë kur mbarojnë vendet.
  assert.deepEqual(await rilexo(2), { status: "refuzuar", arsye_refuzimi: "pa_vende", vende: 0 });
});

test("rasti 2b: K2 ende në pritje me 0 vende kthen 409 dhe nuk ndryshon", async () => {
  await sql("UPDATE udhetimet SET vende = 0 WHERE id = 'U7'");
  assert.equal(await prano(2, DRITONI), 409);

  assert.deepEqual(await rilexo(2), { status: "ne_pritje", arsye_refuzimi: null, vende: 0 });
});

test("rasti 3: shoferi i një udhëtimi tjetër nuk ka leje", async () => {
  assert.equal(await prano(2, BENI), 403);

  assert.deepEqual(await rilexo(2), { status: "ne_pritje", arsye_refuzimi: null, vende: 1 });
});
