import { NextRequest, NextResponse } from "next/server";
import { createSession } from "@/lib/session";

export async function GET(request: NextRequest) {
  try {
    const appUrl = process.env.APP_URL;

    if (!appUrl) {
      return NextResponse.json(
        { error: "APP_URL is not configured." },
        { status: 500 }
      );
    }

    const params = request.nextUrl.searchParams;

    // ==========================================
    // CHECK IF USER CANCELLED LOGIN
    // ==========================================

    if (params.get("openid.mode") === "cancel") {
      const response = NextResponse.redirect(
        new URL("/", appUrl)
      );

      response.cookies.set("steam_auth_state", "", {
        path: "/api/auth/steam",
        maxAge: 0,
      });

      return response;
    }

    // ==========================================
    // VALIDATE LOGIN STATE
    // ==========================================

    const state = params.get("state");

    const savedState = request.cookies.get(
      "steam_auth_state"
    )?.value;

    if (
      !state ||
      !savedState ||
      state !== savedState
    ) {
      return NextResponse.json(
        { error: "Invalid or expired login state." },
        { status: 403 }
      );
    }

    // ==========================================
    // VALIDATE OPENID PARAMETERS
    // ==========================================

    const steamEndpoint =
      "https://steamcommunity.com/openid/login";

    const expectedCallback = new URL(
      "/api/auth/steam/callback",
      appUrl
    );

    expectedCallback.searchParams.set("state", state);

    if (
      params.get("openid.mode") !== "id_res" ||
      params.get("openid.ns") !==
        "http://specs.openid.net/auth/2.0" ||
      params.get("openid.op_endpoint") !== steamEndpoint ||
      params.get("openid.return_to") !==
        expectedCallback.toString()
    ) {
      return NextResponse.json(
        { error: "Invalid OpenID response." },
        { status: 403 }
      );
    }

    // Reject duplicate parameters

    for (const key of params.keys()) {
      if (params.getAll(key).length !== 1) {
        return NextResponse.json(
          { error: "Duplicate authentication parameters." },
          { status: 400 }
        );
      }
    }

    // ==========================================
    // VALIDATE SIGNED FIELDS
    // ==========================================

    const signedFields =
      params.get("openid.signed")?.split(",") ?? [];

    const requiredFields = [
      "op_endpoint",
      "claimed_id",
      "identity",
      "return_to",
      "response_nonce",
      "assoc_handle",
    ];

    const validSignedFields = requiredFields.every(
      (field) =>
        signedFields.includes(field) &&
        params.has(`openid.${field}`)
    );

    if (!validSignedFields || !params.get("openid.sig")) {
      return NextResponse.json(
        { error: "Missing signed OpenID fields." },
        { status: 403 }
      );
    }

    // ==========================================
    // VALIDATE STEAM ID FORMAT
    // ==========================================

    const claimedId = params.get("openid.claimed_id");
    const identity = params.get("openid.identity");

    if (!claimedId || claimedId !== identity) {
      return NextResponse.json(
        { error: "Invalid Steam identity." },
        { status: 403 }
      );
    }

    const steamIdMatch = claimedId.match(
      /^https:\/\/steamcommunity\.com\/openid\/id\/(\d{17})$/
    );

    if (!steamIdMatch) {
      return NextResponse.json(
        { error: "Invalid Steam ID format." },
        { status: 403 }
      );
    }

    // ==========================================
    // VALIDATE RESPONSE TIMESTAMP
    // ==========================================

    const nonce = params.get("openid.response_nonce");

    const timestamp = Date.parse(
      nonce?.slice(0, 20) ?? ""
    );

    if (
      !Number.isFinite(timestamp) ||
      Math.abs(Date.now() - timestamp) > 5 * 60 * 1000
    ) {
      return NextResponse.json(
        { error: "Expired authentication response." },
        { status: 403 }
      );
    }

    // ==========================================
    // VERIFY AUTHENTICATION WITH STEAM
    // ==========================================

    const verificationParams = new URLSearchParams();

    params.forEach((value, key) => {
      if (key.startsWith("openid.")) {
        verificationParams.set(key, value);
      }
    });

    verificationParams.set(
      "openid.mode",
      "check_authentication"
    );

    const verificationResponse = await fetch(
      steamEndpoint,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
        body: verificationParams.toString(),
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      }
    );

    if (!verificationResponse.ok) {
      return NextResponse.json(
        { error: "Steam verification request failed." },
        { status: 502 }
      );
    }

    const verificationResult =
      await verificationResponse.text();

    const isValid = verificationResult
      .split(/\r?\n/)
      .includes("is_valid:true");

    if (!isValid) {
      return NextResponse.json(
        { error: "Steam authentication failed." },
        { status: 403 }
      );
    }

    // ==========================================
    // AUTHENTICATION SUCCESSFUL
    // ==========================================

        // ==========================================
    // AUTHENTICATION SUCCESSFUL
    // ==========================================

    const steamId = steamIdMatch[1];

    // Create authenticated user session

    await createSession(steamId);

    // Redirect user to homepage

    const response = NextResponse.redirect(
      new URL("/", appUrl)
    );

    // Remove temporary authentication cookie

    response.cookies.set("steam_auth_state", "", {
      path: "/api/auth/steam",
      maxAge: 0,
    });

    response.headers.set("Cache-Control", "no-store");

    return response;

  } catch (error) {
    console.error(
      "Steam authentication failed:",
      error instanceof Error ? error.name : "Unknown error"
    );

    return NextResponse.json(
      { error: "Authentication server error." },
      { status: 500 }
    );
  }
}