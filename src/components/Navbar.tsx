"use client";

import Image from "next/image";
import {
    ChevronDown,
    ExternalLink,
    LogOut,
} from "lucide-react";

import {
    useEffect,
    useRef,
    useState,
} from "react";

import type { SteamUser } from "@/types/steam";

interface NavbarProps {
    steamId: string;
}

export default function Navbar({
    steamId,
}: NavbarProps) {

    // ==========================================
    // STATES
    // ==========================================

    const [user, setUser] = useState<SteamUser | null>(null);

    const [isOpen, setIsOpen] = useState(false);

    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const [logoutError, setLogoutError] = useState(false);

    const menuRef = useRef<HTMLDivElement>(null);

    // ==========================================
    // FETCH PROFILE
    // ==========================================

    useEffect(() => {
        const controller = new AbortController();

        async function loadProfile() {
            try {
                const response = await fetch("/api/steam/profile", {
                    cache: "no-store",
                    signal: controller.signal,
                });

                if (response.status === 401) {
                    window.location.replace("/");
                    return;
                }

                if (!response.ok) {
                    throw new Error("Failed to fetch profile.");
                }

                const data: SteamUser = await response.json();

                if (data.steamId === steamId) {
                    setUser(data);
                } else {
                    window.location.reload();
                }

            } catch (error) {
                if (!controller.signal.aborted) {
                    console.error(error);
                }
            }
        }

        loadProfile();

        return () => {
            controller.abort();
        };
    }, [steamId]);

    // ==========================================
    // CLOSE DROPDOWN
    // ==========================================

    useEffect(() => {
        function handleOutsideClick(event: MouseEvent) {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        }

        function handleEscape(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        }

        document.addEventListener(
            "mousedown",
            handleOutsideClick
        );

        document.addEventListener(
            "keydown",
            handleEscape
        );

        return () => {
            document.removeEventListener(
                "mousedown",
                handleOutsideClick
            );

            document.removeEventListener(
                "keydown",
                handleEscape
            );
        };
    }, []);

    // ==========================================
    // LOGOUT
    // ==========================================

    async function handleLogout() {
        try {
            setIsLoggingOut(true);
            setLogoutError(false);

            const response = await fetch("/api/auth/logout", {
                method: "POST",
            });

            if (!response.ok) {
                throw new Error("Logout failed.");
            }

            window.location.replace("/");

        } catch (error) {
            console.error(error);
            setLogoutError(true);
            setIsLoggingOut(false);
        }
    }

    // ==========================================
    // NAVBAR UI
    // ==========================================

    return (
        <header className="sticky top-0 z-40 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-xl">

            <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 md:px-6">

                {/* Logo */}

                {/* Logo */}

                <div className="flex items-center gap-3">

                    <Image
                        src="/logo.svg"
                        alt=""
                        width={42}
                        height={42}
                        priority
                        className="transition-transform duration-300 hover:rotate-12 hover:scale-110"
                    />

                    <div className="text-xl font-bold tracking-tight sm:text-2xl">

                        Steam{" "}

                        <span className="text-blue-500">
                            Roulette
                        </span>

                    </div>

                </div>

                {/* Profile */}

                <div
                    ref={menuRef}
                    className="relative"
                >

                    <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-label="Profile menu"
                        onClick={() => setIsOpen(!isOpen)}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 transition hover:border-zinc-600"
                    >

                        {/* Avatar */}

                        <div className="relative">

                            {user?.avatarMedium ? (

                                <Image
                                    src={user.avatarMedium}
                                    alt={user.username}
                                    width={36}
                                    height={36}
                                    unoptimized
                                    className="h-9 w-9 rounded-full"
                                />

                            ) : (

                                <div className="h-9 w-9 rounded-full bg-zinc-700" />

                            )}

                            {user && (
                                <div
                                    className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-zinc-900 ${user.personaState === 1
                                        ? "bg-green-500"
                                        : user.personaState > 1
                                            ? "bg-yellow-500"
                                            : "bg-zinc-500"
                                        }`}
                                />
                            )}

                        </div>

                        {/* Username */}

                        <span className="hidden max-w-44 truncate text-sm font-medium text-white sm:block">
                            {user?.username ?? "Steam Account"}
                        </span>

                        {/* Dropdown Arrow */}

                        <ChevronDown
                            size={17}
                            className={`text-zinc-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""
                                }`}
                        />

                    </button>

                    {/* Dropdown Menu */}

                    {isOpen && (

                        <div className="absolute right-0 top-full mt-3 w-60 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl">

                            <div className="border-b border-zinc-800 p-4">

                                <p className="truncate font-semibold text-white">
                                    {user?.username ?? "Steam Account"}
                                </p>

                                <p className="mt-1 text-xs text-zinc-500">
                                    {steamId}
                                </p>

                            </div>

                            <div className="p-2">

                                <a
                                    href={`https://steamcommunity.com/profiles/${steamId}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-300 transition hover:bg-zinc-800 hover:text-white"
                                >

                                    <ExternalLink size={16} />

                                    View Steam Profile

                                </a>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    disabled={isLoggingOut}
                                    className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
                                >

                                    <LogOut size={16} />

                                    {isLoggingOut ? "Logging out..." : "Log Out"}

                                </button>

                                {logoutError && (
                                    <p className="px-3 py-2 text-xs text-red-400">
                                        Logout failed. Please try again.
                                    </p>
                                )}

                            </div>

                        </div>

                    )}

                </div>

            </nav>

        </header>
    );
}