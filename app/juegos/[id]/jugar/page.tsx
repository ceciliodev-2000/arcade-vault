import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GamePlayer } from "@/components/game-player";
import { GAMES } from "@/lib/games";

export function generateStaticParams() {
  return GAMES.map(({ id }) => ({ id }));
}

export default function PlayPage({
  params,
}: PageProps<"/juegos/[id]/jugar">) {
  // `params` se lee dentro de <Suspense> para que la navegación sea instantánea.
  return (
    <Suspense
      fallback={
        <div className="av-player" aria-busy="true">
          <div className="crt">
            <div className="crt-screen"></div>
          </div>
        </div>
      }
    >
      <Play params={params} />
    </Suspense>
  );
}

async function Play({
  params,
}: Pick<PageProps<"/juegos/[id]/jugar">, "params">) {
  const { id } = await params;
  const game = GAMES.find((g) => g.id === id);
  if (!game) notFound();

  return <GamePlayer game={game} />;
}
