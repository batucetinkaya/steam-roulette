import Image from "next/image";

const features = [
    {
        icon: "01",
        title: "Connect Your Library",
        description:
            "Sign in with Steam and instantly access your game library.",
    },
    {
        icon: "02",
        title: "Customize Your Pool",
        description:
            "Filter games by playtime and prioritize your forgotten titles.",
    },
    {
        icon: "03",
        title: "Spin & Play",
        description:
            "Let the roulette decide and launch your next adventure.",
    },
];

const backgroundGames = [
    730,
    620,
    550,
    400,
    570,
    440,
    220,
    4000,
    105600,
    413150,
    1245620,
    1091500,
];

export default function LandingPage() {
    return (
        <main className="relative min-h-screen overflow-hidden bg-zinc-950 text-white">

            {/* Background Game Covers */}

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden"
            >
                <div className="landing-background absolute -left-[10%] -top-[10%] grid w-[120%] grid-cols-2 gap-5 opacity-[0.14] md:grid-cols-4">

                    {backgroundGames.map((appId) => (
                        <div
                            key={appId}
                            className="aspect-[460/215] rounded-2xl bg-zinc-900 bg-cover bg-center"
                            style={{
                                backgroundImage: `url("https://cdn.cloudflare.steamstatic.com/steam/apps/${appId}/header.jpg")`,
                            }}
                        />
                    ))}

                </div>

                <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/30 via-zinc-950/80 to-zinc-950" />

            </div>

            {/* Background Glow */}

            <div className="pointer-events-none absolute left-1/2 top-1/4 h-[500px] w-[700px] -translate-x-1/2 rounded-full bg-blue-600/15 blur-[140px]" />

            <div className="pointer-events-none absolute right-0 top-1/3 h-[400px] w-[400px] rounded-full bg-purple-600/10 blur-[150px]" />

            {/* Main Content */}

            <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center px-6 py-20">

                {/* Hero */}

                <div className="landing-hero flex flex-col items-center text-center">

                    <div className="relative mb-8">

                        <div className="absolute inset-0 rounded-full bg-blue-500/30 blur-3xl" />

                        <Image
                            src="/logo.svg"
                            alt="Steam Roulette Logo"
                            width={110}
                            height={110}
                            priority
                            className="floating-logo relative z-10"
                        />

                    </div>

                    <div className="mb-8 rounded-full border border-blue-500/25 bg-blue-500/10 px-5 py-2 text-xs font-medium tracking-widest text-blue-300">
                        YOUR NEXT GAME AWAITS
                    </div>

                    <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl md:text-8xl">

                        Steam{" "}

                        <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-indigo-400 bg-clip-text text-transparent">
                            Roulette
                        </span>

                    </h1>

                    <h2 className="mt-7 text-2xl font-semibold tracking-tight text-zinc-200 sm:text-4xl">
                        Stop scrolling. Start playing.
                    </h2>

                    <p className="mt-5 max-w-lg text-base leading-7 text-zinc-400 sm:text-lg">
                        Too many games and nothing to play?
                        Connect your Steam library and let fate
                        choose your next adventure.
                    </p>

                    {/* Steam Login Button */}

                    <div className="mt-10">

                        <a
                            href="/api/auth/steam"
                            className="inline-flex items-center justify-center rounded-xl transition-all duration-300 hover:scale-105 hover:shadow-[0_0_35px_rgba(59,130,246,0.3)] active:scale-95"
                        >
                            <Image
                                src="https://community.fastly.steamstatic.com/public/images/signinthroughsteam/sits_01.png"
                                alt="Sign in through Steam"
                                width={180}
                                height={35}
                                unoptimized
                                className="h-auto w-52"
                            />
                        </a>

                    </div>

                    <p className="mt-4 text-xs text-zinc-500">
                        Authentication powered by Steam OpenID
                    </p>

                </div>

                {/* Features */}

                <div className="mt-24 grid w-full grid-cols-1 gap-5 md:grid-cols-3">

                    {features.map((feature) => (

                        <div
                            key={feature.title}
                            className="rounded-2xl border border-white/10 bg-zinc-900/50 p-7 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-500/40"
                        >

                            <span className="text-sm font-bold tracking-widest text-blue-400">
                                {feature.icon}
                            </span>

                            <h3 className="mt-4 text-lg font-semibold">
                                {feature.title}
                            </h3>

                            <p className="mt-3 text-sm leading-6 text-zinc-400">
                                {feature.description}
                            </p>

                        </div>

                    ))}

                </div>

            </div>

        </main>
    );
}