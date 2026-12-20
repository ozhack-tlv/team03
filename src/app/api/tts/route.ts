import { NextResponse, type NextRequest } from "next/server";
import { getPartAudio } from "@/lib/tts";
import { DEFAULT_VOICE } from "@/lib/voices";

// Generating a narration takes about 30 seconds.
export const maxDuration = 120;

// GET /api/tts?reel=3&part=0&voice=<id>  ->  { audio_b64, scenes }
// The text always comes from the database (never from the request), so only existing reels can be voiced.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const reel = Number(params.get("reel"));
  const part = Number(params.get("part"));
  const voice = params.get("voice") ?? DEFAULT_VOICE;
  if (!Number.isInteger(reel) || !Number.isInteger(part) || reel < 1 || part < 0) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  if (!process.env.ELEVEN_TOKEN) return NextResponse.json({ error: "no_key" }, { status: 503 });
  try {
    return NextResponse.json(await getPartAudio(reel, part, voice));
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    console.error("tts failed:", message);
    if (message === "bad_key") return NextResponse.json({ error: "bad_key" }, { status: 503 });
    return NextResponse.json({ error: "tts failed" }, { status: 502 });
  }
}
