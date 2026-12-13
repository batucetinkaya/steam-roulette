import { getSession } from "@/lib/session";

import LandingPage from "@/components/LandingPage";
import Navbar from "@/components/Navbar";
import Dashboard from "@/components/Dashboard";

export default async function Home() {
  const session = await getSession();

  if (!session) {
    return <LandingPage />;
  }

  return (
    <>
      <Navbar steamId={session.steamId} />

      <Dashboard
        key={session.steamId}
        steamId={session.steamId}
      />
    </>
  );
}