import { pranoKerkese } from "@/lib/kerkesa";

export const dynamic = "force-dynamic";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  try {
    if (!/^\d+$/.test(id)) {
      return Response.json(
        { status: "fushe", message: "ID-ja e kërkesës nuk është e vlefshme." },
        { status: 400, headers: { "Cache-Control": "no-store" } },
      );
    }

    const result = await pranoKerkese(Number(id));
    const status = result === "hyr" ? 401 : result === "ndaluar" ? 403
      : result === "fushe" ? 400 : result === "nuk_mund" ? 409 : 200;
    const message = result === "hyr" ? "Hyr me GitHub për të vazhduar."
      : result === "ndaluar" ? "Pranimi kërkon shoferin pronar."
      : result === "fushe" ? "ID-ja e kërkesës nuk është e vlefshme."
      : result === "nuk_mund" ? "Kërkesa nuk është në pritje ose nuk ka vende të lira."
      : "Kërkesa u pranua.";
    return Response.json({ status: result, message }, { status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json(
      { status: "gabim", message: "Përgjigjja nuk u ruajt. Provo sërish." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
