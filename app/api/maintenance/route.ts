import { maintenanceState } from "../../../lib/site-theme";

export async function GET() {
  try {
    const state = await maintenanceState();
    return Response.json(state, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Starea mentenanței nu este disponibilă." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}

