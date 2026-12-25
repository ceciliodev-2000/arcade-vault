"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import { useSession, type User } from "@/components/session-provider";

export function AuthForm() {
  const router = useRouter();
  const { login } = useSession();
  const [tab, setTab] = useState<"in" | "up">("in");
  const formRef = useRef<HTMLFormElement>(null);

  // Al salir, la ruta queda oculta y no desmontada: se vacía el formulario.
  useLayoutEffect(() => {
    const form = formRef.current;
    return () => {
      form?.reset();
      setTab("in");
    };
  }, []);

  const enter = (user: User) => {
    login(user);
    router.push("/");
  };

  // Acceso falso: la contraseña y el correo se ignoran.
  const submit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const user = String(new FormData(e.currentTarget).get("user") ?? "");
    enter({ name: (user || "PLAYER1").toUpperCase().slice(0, 10) });
  };

  return (
    <div className="av-auth-wrap fade-in">
      <div className="auth-card">
        <div className="auth-header">
          <div className="mark"></div>
          <h2 className="neon-cyan">ARCADE VAULT</h2>
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: "var(--ink-faint)",
              letterSpacing: "0.16em",
              marginTop: 6,
            }}
          >
            ACCESO AL SISTEMA · v2.6
          </div>
        </div>

        <div className="auth-tabs">
          <button
            className={tab === "in" ? "on" : ""}
            onClick={() => setTab("in")}
          >
            INICIAR SESIÓN
          </button>
          <button
            className={tab === "up" ? "on" : ""}
            onClick={() => setTab("up")}
          >
            CREAR CUENTA
          </button>
        </div>

        <form ref={formRef} onSubmit={submit}>
          <div className="field">
            <label>Usuario</label>
            <input name="user" placeholder="px_kai" />
          </div>
          {tab === "up" && (
            <div className="field slide-in">
              <label>Correo electrónico</label>
              <input
                type="email"
                name="email"
                placeholder="jugador@vault.gg"
              />
            </div>
          )}
          <div className="field">
            <label>Contraseña</label>
            <input type="password" name="password" placeholder="••••••••" />
          </div>

          <button
            className="btn lg"
            type="submit"
            style={{ width: "100%", marginTop: 8 }}
          >
            {tab === "in" ? "ENTRAR AL VAULT" : "CREAR Y JUGAR"}
          </button>
        </form>

        <button
          className="btn ghost"
          style={{ width: "100%", marginTop: 10 }}
          onClick={() => enter(null)}
        >
          JUGAR COMO INVITADO
        </button>

        <div className="auth-divider">O CONTINÚA CON</div>
        <div className="social">
          <button className="btn ghost" type="button">
            ◆{"  "}GOOGLE
          </button>
          <button className="btn ghost" type="button">
            ▣{"  "}GITHUB
          </button>
        </div>

        <div
          style={{
            marginTop: 18,
            textAlign: "center",
            fontSize: 11,
            color: "var(--ink-faint)",
            letterSpacing: "0.1em",
          }}
        >
          AL ENTRAR ACEPTAS LOS TÉRMINOS DEL SALÓN ARCADE
        </div>
      </div>
    </div>
  );
}
