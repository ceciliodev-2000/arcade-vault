import Link from "next/link";

export default function NotFound() {
  return (
    <div
      className="av-player fade-in"
      style={{ maxWidth: 720, textAlign: "center" }}
    >
      {/* Una recreativa encendida y sin juego: solo queda el suelo de la arena. */}
      <div className="crt">
        <div className="crt-screen">
          <div className="game-arena">
            <div className="grid-floor"></div>
          </div>
          <div className="crt-content">
            <div>
              <h1
                className="pixel neon-magenta flicker"
                style={{ fontSize: "clamp(48px, 14vw, 112px)", margin: 0 }}
              >
                404
              </h1>
              <div
                className="pixel neon-yellow"
                style={{ fontSize: "clamp(11px, 3vw, 18px)", marginTop: 16 }}
              >
                Juego no encontrado
              </div>
            </div>
          </div>
        </div>
        <div className="crt-bottom">
          <span>CRT-83</span>
          <span>SIN CARTUCHO</span>
        </div>
      </div>

      <p style={{ color: "var(--ink-dim)", margin: "32px auto 20px" }}>
        Esta dirección no lleva a ningún juego ni pantalla del Vault.
      </p>
      <Link className="btn lg" href="/">
        VOLVER AL VAULT
      </Link>
    </div>
  );
}
