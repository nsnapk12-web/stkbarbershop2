import { readTheme } from "../../../lib/site-theme";
import { bookingJson } from "../../../lib/booking-store";
export async function GET() {
  try { return bookingJson({ christmas: await readTheme() }); }
  catch { return bookingJson({ error: "Tema nu poate fi încărcată momentan." }, 503); }
}
