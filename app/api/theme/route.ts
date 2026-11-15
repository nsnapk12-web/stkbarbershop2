import { themeRequest } from "../../../lib/site-theme";
export async function GET() {
  try {
    const r = await themeRequest(); if (!r.ok) throw new Error();
    const rows = await r.json() as {christmas:boolean}[]; if (!rows.length) throw new Error();
    return Response.json(rows[0], {headers:{"Cache-Control":"no-store"}});
  } catch { return Response.json({error:"Setarea tematicii nu este disponibilă."}, {status:503}); }
}
