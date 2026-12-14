import { NextRequest, NextResponse } from "next/server";

import { deleteSession } from "@/lib/session";

export async function POST(request: NextRequest) {
    try {
        const appUrl = process.env.APP_URL;

        if (!appUrl) {
            return NextResponse.json(
                { error: "APP_URL is not configured." },
                { status: 500 }
            );
        }

        const origin = request.headers.get("origin");

        if (origin !== new URL(appUrl).origin) {
            return NextResponse.json(
                { error: "Invalid request origin." },
                { status: 403 }
            );
        }

        await deleteSession();

        return NextResponse.json(
            {
                success: true,
                message: "Logged out successfully.",
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );

    } catch {
        return NextResponse.json(
            { error: "Failed to logout." },
            { status: 500 }
        );
    }
}