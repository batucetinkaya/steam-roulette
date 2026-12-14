import "server-only";

import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const SESSION_COOKIE_NAME = "steam_session";

const SESSION_DURATION = 60 * 60 * 24 * 7;

const ISSUER = "steam-roulette";
const AUDIENCE = "steam-roulette-web";

// ==========================================
// SESSION TYPE
// ==========================================

export interface SessionPayload {
    steamId: string;
}

// ==========================================
// GET SECRET KEY
// ==========================================

function getSecretKey() {
    const secret = process.env.SESSION_SECRET;

    if (!secret || !/^[a-f0-9]{64}$/i.test(secret)) {
        throw new Error(
            "SESSION_SECRET must be a 64-character hex string."
        );
    }

    return new TextEncoder().encode(secret);
}

// ==========================================
// CREATE SESSION
// ==========================================

export async function createSession(steamId: string) {
    if (!/^\d{17}$/.test(steamId)) {
        throw new Error("Invalid Steam ID.");
    }

    const token = await new SignJWT({ steamId })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setIssuer(ISSUER)
        .setAudience(AUDIENCE)
        .setExpirationTime("7d")
        .sign(getSecretKey());

    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: SESSION_DURATION,
        path: "/",
    });
}

// ==========================================
// GET AND VERIFY SESSION
// ==========================================

export async function getSession():
    Promise<SessionPayload | null> {

    const cookieStore = await cookies();

    const token = cookieStore.get(
        SESSION_COOKIE_NAME
    )?.value;

    if (!token) {
        return null;
    }

    const secretKey = getSecretKey();

    try {
        const { payload } = await jwtVerify(
            token,
            secretKey,
            {
                algorithms: ["HS256"],
                issuer: ISSUER,
                audience: AUDIENCE,
                requiredClaims: ["exp", "iat", "steamId"],
            }
        );

        if (
            typeof payload.steamId !== "string" ||
            !/^\d{17}$/.test(payload.steamId)
        ) {
            return null;
        }

        return {
            steamId: payload.steamId,
        };
    } catch {
        return null;
    }
}

// ==========================================
// DELETE SESSION
// ==========================================

export async function deleteSession() {
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
    });
}