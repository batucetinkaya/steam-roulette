import { NextResponse } from "next/server";

import { getSession } from "@/lib/session";

export async function GET() {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json(
                {
                    authenticated: false,
                    user: null,
                },
                {
                    headers: {
                        "Cache-Control": "no-store",
                    },
                }
            );
        }

        return NextResponse.json(
            {
                authenticated: true,
                user: {
                    steamId: session.steamId,
                },
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );

    } catch {
        return NextResponse.json(
            {
                error: "Failed to verify session.",
            },
            {
                status: 500,
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    }
}