// Readable characters only: no 0/O or 1/l/I to misread when it's read out.
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/**
 * A password for the client link, from the browser's secure random source.
 * Twelve characters: it's shown once (the server keeps only a hash), so it
 * has to stand on its own (audit SEC-3).
 */
export function randomPassword(length = 12): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  // 256 is not a multiple of 55, so drop the top values to keep every
  // character equally likely.
  const limit = 256 - (256 % ALPHABET.length);
  let out = "";
  for (let i = 0; out.length < length; i++) {
    if (i >= bytes.length) {
      crypto.getRandomValues(bytes);
      i = 0;
    }
    if (bytes[i] < limit) out += ALPHABET[bytes[i] % ALPHABET.length];
  }
  return out;
}
