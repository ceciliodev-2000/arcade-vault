"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import type { Game } from "@/lib/games";

export function GameCard({ game }: { game: Game }) {
  const router = useRouter();
  const tiltRef = useRef<HTMLDivElement>(null);
  const href = `/juegos/${game.id}`;
  const btnColor =
    game.color === "magenta" || game.color === "yellow" ? game.color : "";

  const onMove = (e: React.MouseEvent) => {
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `translateY(-6px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg)`;
  };
  // También al navegar: la ruta queda oculta, no desmontada, y conservaría la inclinación.
  const resetTilt = () => {
    const el = tiltRef.current;
    if (el) el.style.transform = "";
  };

  return (
    <div
      ref={tiltRef}
      className="card"
      onMouseMove={onMove}
      onMouseLeave={resetTilt}
      onClick={() => {
        resetTilt();
        router.push(href);
      }}
    >
      <div className="cover">
        <div className={"cover-bg " + game.cover}></div>
        <div className="label">{game.cat}</div>
      </div>
      <div className="meta">
        <div className="title">{game.title}</div>
        <div className="desc">{game.short}</div>
        <div className="row">
          <div className="score-badge">
            <span>MEJOR PUNTUACIÓN</span>
            <b>{game.best.toLocaleString("es-ES")}</b>
          </div>
          <Link
            className={"btn " + btnColor}
            href={href}
            onClick={(e) => {
              e.stopPropagation();
              resetTilt();
            }}
          >
            JUGAR
          </Link>
        </div>
      </div>
    </div>
  );
}
