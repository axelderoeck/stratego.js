import { CODE_ALPHABET, CODE_LENGTH } from "@shared/protocol";

/** The game code in what a player typed or pasted: the code itself, or an invite link. */
export function parseGameCode(input: string): string | null {
  const text = input.trim();
  const fromLink = /\/play\/([^/?#\s]+)/i.exec(text);
  const code = (fromLink ? fromLink[1] : text).toUpperCase();
  const valid = code.length === CODE_LENGTH && [...code].every((c) => CODE_ALPHABET.includes(c));
  return valid ? code : null;
}
