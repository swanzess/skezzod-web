/** SHA-1 hex digest via the browser's native Web Crypto — no library
 *  needed. Shared by the Breach Watch (email) and Password checker (item
 *  F) pages, both of which send only the hash to our backend, never the
 *  raw value — see app/core/breach.py's docstring for the full
 *  k-anonymity design on the server side. */
export async function sha1Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-1", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
