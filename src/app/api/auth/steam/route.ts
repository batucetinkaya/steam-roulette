import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";

export async function GET() {
  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    return NextResponse.json(
      { error: "APP_URL is not configured." },
      { status: 500 }
    );
  }

  // Generate a unique login state

  const state = randomBytes(32).toString("hex");

  // Callback URL

  const callbackUrl = new URL(
    "/api/auth/steam/callback",
    appUrl
  );

  callbackUrl.searchParams.set("state", state);

  // Steam OpenID endpoint

  const steamUrl = new URL(
    "https://steamcommunity.com/openid/login"
  );

  // OpenID parameters

  steamUrl.searchParams.set(
    "openid.ns",
    "http://specs.openid.net/auth/2.0"
  );

  steamUrl.searchParams.set(
    "openid.mode",
    "checkid_setup"
  );

  steamUrl.searchParams.set(
    "openid.return_to",
    callbackUrl.toString()
  );

  steamUrl.searchParams.set(
    "openid.realm",
    new URL(appUrl).origin + "/"
  );

  steamUrl.searchParams.set(
    "openid.identity",
    "http://specs.openid.net/auth/2.0/identifier_select"
  );

  steamUrl.searchParams.set(
    "openid.claimed_id",
    "http://specs.openid.net/auth/2.0/identifier_select"
  );

  // Redirect user to Steam

  const response = NextResponse.redirect(steamUrl);

  // Store temporary login state

  response.cookies.set("steam_auth_state", state, {
    httpOnly: true,
    secure: new URL(appUrl).protocol === "https:",
    sameSite: "lax",
    path: "/api/auth/steam",
    maxAge: 600,
  });

  response.headers.set("Cache-Control", "no-store");

  return response;
}