import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** Der Schlüssel liegt nur auf diesem Rechner und nie in Git oder in der Datenbank. */
const file = fileURLToPath(new URL("../.secret-key", import.meta.url));
if (!existsSync(file)) writeFileSync(file, randomBytes(32), { mode: 0o600 });
const key = readFileSync(file);

export function encrypt(text: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const data = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString("base64");
}

export function decrypt(value: string): string {
  const all = Buffer.from(value, "base64");
  const decipher = createDecipheriv("aes-256-gcm", key, all.subarray(0, 12));
  decipher.setAuthTag(all.subarray(12, 28));
  return decipher.update(all.subarray(28), undefined, "utf8") + decipher.final("utf8");
}
