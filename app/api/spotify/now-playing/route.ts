export const dynamic = "force-dynamic";

const TOKEN_URL = "https://accounts.spotify.com/api/token";
const NOW_PLAYING_URL =
  "https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode";

// Returns playing: false, and shows the reason only during local development
function notPlaying(debug: Record<string, unknown>) {
  if (process.env.NODE_ENV === "development") {
    console.log("[spotify]", debug);
    return Response.json({ playing: false, debug });
  }
  return Response.json({ playing: false });
}

export async function GET() {
  const {
    SPOTIFY_CLIENT_ID: id,
    SPOTIFY_CLIENT_SECRET: secret,
    SPOTIFY_REFRESH_TOKEN: refresh,
  } = process.env;

  if (!id || !secret || !refresh) {
    return notPlaying({ step: "env", id: !!id, secret: !!secret, refresh: !!refresh });
  }

  try {
    const tokenRes = await fetch(TOKEN_URL, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${id}:${secret}`).toString("base64"),
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: refresh,
      }),
      cache: "no-store",
    });
    const token = await tokenRes.json();

    if (!tokenRes.ok) {
      return notPlaying({ step: "token", status: tokenRes.status, error: token });
    }

    const res = await fetch(NOW_PLAYING_URL, {
      headers: { Authorization: `Bearer ${token.access_token}` },
      cache: "no-store",
    });

    if (res.status !== 200) {
      return notPlaying({
        step: "player",
        status: res.status,
        body: await res.text(),
        scope: token.scope,
      });
    }

    const data = await res.json();
    const item = data.item;

    if (!data.is_playing || !item) {
      return notPlaying({
        step: "data",
        isPlaying: data.is_playing,
        type: data.currently_playing_type,
      });
    }

    return Response.json({
      playing: true,
      title: item.name,
      // tracks have artists, podcast episodes have a show
      artist:
        item.artists?.map((a: { name: string }) => a.name).join(", ") ??
        item.show?.name ??
        "",
      albumArt: item.album?.images?.[0]?.url ?? item.images?.[0]?.url ?? null,
      url: item.external_urls?.spotify ?? "",
    });
  } catch (error) {
    return notPlaying({ step: "exception", message: String(error) });
  }
}