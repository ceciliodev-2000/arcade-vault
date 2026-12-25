"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession } from "@/components/session-provider";

export function Nav() {
  const pathname = usePathname();
  const { user, signOut } = useSession();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);
  const active = (isActive: boolean) => (isActive ? "active" : "");
  const inHome = pathname === "/juegos";
  const inLibrary = pathname === "/" || pathname.startsWith("/juegos/");
  const inHall = pathname === "/salon";
  const inAbout = pathname === "/acerca";

  return (
    <>
      <nav className="av-nav">
        <Link className="logo" href="/juegos" onClick={close}>
          <div className="logo-mark"></div>
          <div className="logo-text neon-cyan">
            ARCADE <span className="neon-magenta">VAULT</span>
          </div>
        </Link>
        <div className="links">
          <Link className={active(inHome)} href="/juegos">
            Inicio
          </Link>
          <Link className={active(inLibrary)} href="/">
            Biblioteca
          </Link>
          <Link className={active(inHall)} href="/salon">
            Salón de la Fama
          </Link>
          <Link className={active(inAbout)} href="/acerca" prefetch={false}>
            Acerca de
          </Link>
        </div>
        <div className="spacer"></div>
        <div className="coin-counter">
          <span className="coin"></span>
          <span>CRÉDITOS · 03</span>
        </div>
        {user ? (
          <button className="btn ghost auth-btn" onClick={signOut}>
            {user.name} ▾
          </button>
        ) : (
          <Link className="btn auth-btn" href="/auth" onClick={close}>
            Iniciar Sesión
          </Link>
        )}
        <button
          className="btn ghost hamburger"
          onClick={() => setOpen(true)}
          aria-label="Menú"
        >
          ≡
        </button>
      </nav>

      <div
        className={"av-mobile-backdrop" + (open ? " open" : "")}
        onClick={close}
      ></div>
      <aside className={"av-mobile-panel" + (open ? " open" : "")}>
        <div
          className="pixel neon-cyan"
          style={{ fontSize: 11, marginBottom: 16 }}
        >
          MENÚ
        </div>
        <Link className={active(inHome)} href="/juegos" onClick={close}>
          Inicio
        </Link>
        <Link className={active(inLibrary)} href="/" onClick={close}>
          Biblioteca
        </Link>
        <Link className={active(inHall)} href="/salon" onClick={close}>
          Salón de la Fama
        </Link>
        <Link className={active(inAbout)} href="/acerca" prefetch={false} onClick={close}>
          Acerca de
        </Link>
        <Link
          className={active(pathname === "/auth")}
          href="/auth"
          onClick={close}
        >
          {user ? "Cuenta" : "Iniciar Sesión"}
        </Link>
        <div style={{ flex: 1 }}></div>
        <div
          className="pixel"
          style={{
            fontSize: 9,
            color: "var(--ink-faint)",
            letterSpacing: "0.16em",
          }}
        >
          CRÉDITOS · 03
        </div>
      </aside>
    </>
  );
}
