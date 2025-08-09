/**
 * Simple AES-GCM encryption using Web Crypto.
 * We derive a key from the user's PIN with PBKDF2.
 * All data stays in the browser (localStorage).
 */
export async function hashPIN(pin: string): Promise<string> {
  const enc = new TextEncoder().encode(pin);
  const hash = await crypto.subtle.digest("SHA-256", enc);
  return b64(hash);
}

async function deriveKey(pin: string, salt: Uint8Array) {
  const enc = new TextEncoder();
  const baseKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(pin),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptProfile(data: any, pin: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(pin, salt);
  const json = new TextEncoder().encode(JSON.stringify(data));
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, json);
  const payload = {
    iv: b64(iv.buffer),
    salt: b64(salt.buffer),
    data: b64(cipher)
  };
  localStorage.setItem("sova_profile", JSON.stringify(payload));
  return JSON.stringify(payload);
}

export async function decryptProfile(payload: string, pin: string): Promise<any> {
  const obj = JSON.parse(payload);
  const iv = new Uint8Array(atob(obj.iv).split("").map(c => c.charCodeAt(0)));
  const salt = new Uint8Array(atob(obj.salt).split("").map(c => c.charCodeAt(0)));
  const cipher = Uint8Array.from(atob(obj.data), c => c.charCodeAt(0));
  const key = await deriveKey(pin, salt);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
  const json = new TextDecoder().decode(plain);
  return JSON.parse(json);
}

function b64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}
