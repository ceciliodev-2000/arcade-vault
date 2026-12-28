export type ContactInput = {
  name: string;
  email: string;
  msg: string;
  website: string; // campo oculto para bots; debe llegar vacío
};

export type ContactResult = { ok: true } | { ok: false };

export const CONTACT_MAX_LENGTH = {
  name: 50,
  email: 254,
  msg: 2000,
} as const;
