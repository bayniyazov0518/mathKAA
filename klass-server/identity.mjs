// Checks who somebody is: Google ID tokens, password keys and session tokens.
import { ApiError } from "./errors.mjs";

const encoder = new TextEncoder();
const hex = buffer => Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, "0")).join("");

export const sha256 = async text => hex(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
export const randomHex = bytes => hex(crypto.getRandomValues(new Uint8Array(bytes)));

export async function hmac(env, text) {
  // Without the secret every hash would be guessable, so nothing works until it is set.
  if (typeof env.PEPPER !== "string" || env.PEPPER.length < 32) throw new Error("PEPPER is missing or too short");
  const key = await crypto.subtle.importKey("raw", encoder.encode(env.PEPPER), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, encoder.encode(text)));
}

export function sameText(a, b) {
  if (a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

const fromBase64Url = text => Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), char => char.charCodeAt(0));
const jsonPart = text => JSON.parse(new TextDecoder().decode(fromBase64Url(text)));

const GOOGLE_KEYS = "https://www.googleapis.com/oauth2/v3/certs";
let googleKeys = { keys: [], until: 0 };

async function googleKey(kid) {
  let found = googleKeys.keys.find(key => key.kid === kid);
  if (!found || googleKeys.until < Date.now()) {
    const response = await fetch(GOOGLE_KEYS);
    if (!response.ok) throw new ApiError(503, "googleUnavailable");
    googleKeys = { keys: (await response.json()).keys, until: Date.now() + 3600000 };
    found = googleKeys.keys.find(key => key.kid === kid);
  }
  return found;
}

// Returns Google's permanent number for the account. The token also has an email and a picture;
// they are never stored.
export async function googleSub(env, credential) {
  if (!env.GOOGLE_CLIENT_ID) throw new ApiError(503, "googleOff");
  const denied = new ApiError(401, "googleFailed");
  if (typeof credential !== "string" || credential.length > 4096) throw denied;
  const parts = credential.split(".");
  if (parts.length !== 3) throw denied;
  let header, claims, signature;
  try {
    [header, claims, signature] = [jsonPart(parts[0]), jsonPart(parts[1]), fromBase64Url(parts[2])];
  } catch { throw denied; }
  if (header?.alg !== "RS256" || typeof header.kid !== "string") throw denied;
  const jwk = await googleKey(header.kid);
  if (!jwk) throw denied;
  const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e }, algorithm, false, ["verify"]);
  if (!await crypto.subtle.verify(algorithm, key, signature, encoder.encode(`${parts[0]}.${parts[1]}`))) throw denied;
  const now = Date.now() / 1000;
  if (claims.aud !== env.GOOGLE_CLIENT_ID || !["https://accounts.google.com", "accounts.google.com"].includes(claims.iss) ||
      !(claims.exp > now) || !(claims.iat <= now + 300) || typeof claims.sub !== "string" || !/^\d{1,64}$/.test(claims.sub)) throw denied;
  return claims.sub;
}
