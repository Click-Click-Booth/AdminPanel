import { randomInt } from "crypto";

// No vowels, so codes never spell words, and no 0/1/I/L/O, which are easy to misread.
const ALPHABET = "23456789BCDFGHJKMNPQRSTVWXYZ";
const GROUP_LENGTH = 5;

/**
 * Random event PIN such as "K7XQM-4WRTB" (about 48 bits, so it can't be guessed
 * from a client's name or date). The public site's unlock route also accepts it
 * without the dash; keep the two in step if this format changes.
 */
export function generateAccessCode(): string {
  const group = () =>
    Array.from({ length: GROUP_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `${group()}-${group()}`;
}
