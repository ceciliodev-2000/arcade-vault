"use server";

import { Resend } from "resend";
import {
  CONTACT_MAX_LENGTH,
  type ContactInput,
  type ContactResult,
} from "@/lib/contact";

const EMAIL_FORMAT = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendContactMessage(
  input: ContactInput,
): Promise<ContactResult> {
  // La acción es un POST público: los argumentos pueden ser cualquier cosa.
  if (input?.website) return { ok: true };

  const name = clean(input?.name, CONTACT_MAX_LENGTH.name);
  const email = clean(input?.email, CONTACT_MAX_LENGTH.email);
  const msg = clean(input?.msg, CONTACT_MAX_LENGTH.msg);
  if (!name || !email || !msg || !EMAIL_FORMAT.test(email)) {
    return { ok: false };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("Contacto: faltan RESEND_API_KEY o CONTACT_TO_EMAIL.");
    return { ok: false };
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: "Arcade Vault <onboarding@resend.dev>",
      to,
      replyTo: email,
      subject: `Contacto Arcade Vault — ${name.replace(/[\r\n]+/g, " ")}`,
      text: `Nombre: ${name}\nCorreo: ${email}\n\n${msg}`,
    });
    if (error) {
      console.error("Contacto: Resend rechazó el envío.", error);
      return { ok: false };
    }
  } catch (cause) {
    console.error("Contacto: no se pudo enviar el correo.", cause);
    return { ok: false };
  }

  return { ok: true };
}

// Recorta el campo; devuelve "" si no es texto o supera el máximo.
function clean(value: unknown, max: number) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return trimmed.length > max ? "" : trimmed;
}
