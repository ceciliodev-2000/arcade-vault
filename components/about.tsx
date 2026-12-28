"use client";

import { useEffect, useId, useRef, useState } from "react";
import { sendContactMessage } from "@/app/acerca/actions";
import { CONTACT_MAX_LENGTH, type ContactInput } from "@/lib/contact";

type IconKind = "HEART" | "BROWSER" | "PLANT";

const HIGHLIGHTS: {
  icon: IconKind;
  text: string;
  color: "magenta" | "cyan" | "green";
}[] = [
  { icon: "HEART", text: "HECHO CON ❤️ PARA JUGADORES", color: "magenta" },
  {
    icon: "BROWSER",
    text: "JUEGOS EN HTML — CORREN EN CUALQUIER NAVEGADOR",
    color: "cyan",
  },
  { icon: "PLANT", text: "PROYECTO EN CONSTANTE CRECIMIENTO", color: "green" },
];

const EMPTY_FORM: ContactInput = { name: "", email: "", msg: "", website: "" };

type Status =
  | { step: "editing" | "sending" | "error" }
  | { step: "sent"; name: string };

export function About() {
  const rootRef = useReveal();

  return (
    <div ref={rootRef} className="about fade-in">
      <section className="about-hero">
        <div className="kicker pixel neon-yellow">▸ ACERCA DE</div>
        <h1 className="about-title">ACERCA DE ARCADE VAULT</h1>
        <p className="about-mission">
          ARCADE VAULT nació del amor por los videojuegos clásicos. Nuestra
          misión es preservar y celebrar los arcades que definieron una
          generación, haciéndolos accesibles para todos, en cualquier lugar y
          sin costo.
        </p>

        <div className="highlight-row">
          {HIGHLIGHTS.map((highlight, i) => (
            <div
              key={highlight.icon}
              className={"highlight " + highlight.color}
              style={{ transitionDelay: i * 80 + "ms" }}
            >
              <HighlightIcon kind={highlight.icon} />
              <div className="hl-text pixel">{highlight.text}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="about-divider reveal" aria-hidden="true">
        <div className="div-bar"></div>
        <div className="div-pixels">
          {Array.from({ length: 24 }, (_, i) => (
            <span key={i} style={{ animationDelay: i * 80 + "ms" }}></span>
          ))}
        </div>
        <div className="div-bar"></div>
      </div>

      <section className="about-contact reveal">
        <div className="contact-grid">
          <div className="contact-intro">
            <div className="kicker pixel neon-cyan">▸ CONTACTO</div>
            <h2 className="contact-title">CONTÁCTANOS</h2>
            <p className="contact-sub">
              ¿Tienes alguna sugerencia, quieres proponer un juego, o
              simplemente quieres saludar? Escríbenos.
            </p>
            <div className="contact-tips">
              <div className="tip">
                <span className="tip-led"></span>RESPUESTA EN 24-48H
              </div>
              <div className="tip">
                <span className="tip-led y"></span>SUGERENCIAS BIENVENIDAS
              </div>
              <div className="tip">
                <span className="tip-led m"></span>SIN SPAM, JAMÁS
              </div>
            </div>
          </div>

          <ContactForm />
        </div>
      </section>
    </div>
  );
}

// Muestra cada .reveal de esta pantalla al entrar en la vista. Con cacheComponents
// la ruta se oculta sin desmontarse: el efecto se limpia y se vuelve a ejecutar.
function useReveal() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );
    root
      .querySelectorAll(".reveal:not(.in)")
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return rootRef;
}

function ContactForm() {
  const id = useId();
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState<Status>({ step: "editing" });
  const [shake, setShake] = useState(false);

  const sending = status.step === "sending";

  const update = (field: keyof ContactInput, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const submit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    if (!form.name.trim() || !form.email.trim() || !form.msg.trim()) {
      setShake(true);
      setTimeout(() => setShake(false), 400);
      return;
    }
    setStatus({ step: "sending" });
    try {
      const result = await sendContactMessage(form);
      setStatus(
        result.ok
          ? { step: "sent", name: form.name.trim() }
          : { step: "error" },
      );
    } catch {
      setStatus({ step: "error" });
    }
  };

  const reset = () => {
    setStatus({ step: "editing" });
    setForm(EMPTY_FORM);
  };

  const retry = () => setStatus({ step: "editing" });

  return (
    <form
      className={"contact-form" + (shake ? " shake" : "")}
      onSubmit={submit}
    >
      {status.step === "editing" || status.step === "sending" ? (
        <>
          <div className="field">
            <label htmlFor={id + "name"}>NOMBRE</label>
            <input
              id={id + "name"}
              maxLength={CONTACT_MAX_LENGTH.name}
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="px_kai"
            />
          </div>
          <div className="field">
            <label htmlFor={id + "email"}>CORREO ELECTRÓNICO</label>
            <input
              id={id + "email"}
              type="email"
              maxLength={CONTACT_MAX_LENGTH.email}
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="jugador@vault.gg"
            />
          </div>
          <div className="field">
            <label htmlFor={id + "msg"}>MENSAJE</label>
            <textarea
              id={id + "msg"}
              rows={5}
              maxLength={CONTACT_MAX_LENGTH.msg}
              value={form.msg}
              onChange={(e) => update("msg", e.target.value)}
              placeholder="Cuéntanos qué tienes en mente…"
            />
          </div>
          {/* Trampa para bots: fuera de la vista y del orden de tabulación. */}
          <div
            aria-hidden="true"
            style={{ position: "absolute", left: -10000 }}
          >
            <input
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={form.website}
              onChange={(e) => update("website", e.target.value)}
            />
          </div>
          <button
            className="btn xl press"
            type="submit"
            style={{ width: "100%" }}
            disabled={sending}
          >
            {sending ? "ENVIANDO…" : "▶  ENVIAR MENSAJE"}
          </button>
        </>
      ) : status.step === "sent" ? (
        <Terminal>
          <div className="line dim">[OK] Conectando con servidor…</div>
          <div className="line dim">[OK] Validando contenido…</div>
          <div className="line dim">[OK] Transmitiendo paquete…</div>
          <div className="line success">
            &gt; MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS,{" "}
            {status.name.toUpperCase()}.<span className="caret">_</span>
          </div>
          <div style={{ marginTop: 18 }}>
            <button className="btn ghost" type="button" onClick={reset}>
              ENVIAR OTRO MENSAJE
            </button>
          </div>
        </Terminal>
      ) : (
        <Terminal error>
          <div className="line failure" role="alert">
            [ERROR] NO SE PUDO TRANSMITIR EL MENSAJE. INTÉNTALO DE NUEVO.
          </div>
          <div style={{ marginTop: 18 }}>
            <button className="btn ghost" type="button" onClick={retry}>
              REINTENTAR
            </button>
          </div>
        </Terminal>
      )}
    </form>
  );
}

// Marco de terminal; con error se pinta en rojo.
function Terminal({
  error = false,
  children,
}: {
  error?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={"terminal-success" + (error ? " terminal-error" : "")}>
      <div className="term-bar">
        <span className="dot r"></span>
        <span className="dot y"></span>
        <span className="dot g"></span>
        <span className="term-title">VAULT-OS {"//"} TERMINAL</span>
      </div>
      <div className="term-body">
        <div className="line">
          <span className="prompt">vault@arcade:~$</span> ./send_message
          --to=team
        </div>
        {children}
      </div>
    </div>
  );
}

// Iconos de estilo píxel; el brillo toma el color de la tarjeta.
function HighlightIcon({ kind }: { kind: IconKind }) {
  switch (kind) {
    case "HEART":
      return (
        <svg className="hl-icon" viewBox="0 0 16 16" aria-hidden="true">
          <g fill="currentColor">
            <rect x="2" y="3" width="4" height="2" />
            <rect x="10" y="3" width="4" height="2" />
            <rect x="1" y="4" width="2" height="4" />
            <rect x="13" y="4" width="2" height="4" />
            <rect x="2" y="8" width="2" height="2" />
            <rect x="12" y="8" width="2" height="2" />
            <rect x="3" y="9" width="10" height="2" />
            <rect x="4" y="11" width="8" height="2" />
            <rect x="5" y="12" width="6" height="2" />
            <rect x="6" y="13" width="4" height="1" />
            <rect x="7" y="14" width="2" height="1" />
          </g>
        </svg>
      );
    case "BROWSER":
      return (
        <svg className="hl-icon" viewBox="0 0 16 16" aria-hidden="true">
          <g fill="currentColor">
            <rect x="1" y="2" width="14" height="12" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <rect x="1" y="2" width="14" height="3" />
            <rect x="3" y="3" width="1" height="1" fill="#0a0a0f" />
            <rect x="5" y="3" width="1" height="1" fill="#0a0a0f" />
            <rect x="7" y="3" width="1" height="1" fill="#0a0a0f" />
            <rect x="3" y="7" width="4" height="1" />
            <rect x="3" y="9" width="6" height="1" />
            <rect x="3" y="11" width="3" height="1" />
          </g>
        </svg>
      );
    case "PLANT":
      return (
        <svg className="hl-icon" viewBox="0 0 16 16" aria-hidden="true">
          <g fill="currentColor">
            <rect x="7" y="2" width="2" height="10" />
            <rect x="4" y="4" width="3" height="2" />
            <rect x="9" y="6" width="3" height="2" />
            <rect x="3" y="3" width="2" height="2" />
            <rect x="11" y="5" width="2" height="2" />
            <rect x="3" y="12" width="10" height="2" />
            <rect x="4" y="14" width="8" height="1" />
          </g>
        </svg>
      );
  }
}
