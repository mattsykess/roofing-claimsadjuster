import { site, wp } from "./config/site";
const phonePattern =
  /^(?:\+?1[ .-]?)?(?:\([2-9]\d{2}\)|[2-9]\d{2})[ .-]?[2-9]\d{2}[ .-]?\d{4}$/;
const emailPattern =
  /^[a-z0-9!#$%&'*+/=?^_{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i;

export const limits = { name: 100, phone: 20, email: 254, details: 2000 };
export type Field = keyof typeof limits;
export function fieldError(name: Field, raw: string) {
  if (raw.length > limits[name])
    return "Use at most " + limits[name] + " characters.";
  if (/\p{Cc}/u.test(raw.replace(/[\r\n\t]/g, "")))
    return "Remove unsupported control characters.";
  const value = raw.trim();
  if (name === "name") {
    if (!value) return "Enter your full name.";
    if (!/\p{L}/u.test(value) || /\p{N}/u.test(value))
      return "Enter a name with letters and no numbers.";
  }
  if (name === "phone") {
    if (!value) return "Enter your mobile number.";
    if (!phonePattern.test(value))
      return "Use a US number like (312) 555-0123.";
  }
  if (name === "email") {
    if (!value) return "Enter your work email.";
    if (
      value.length > 254 ||
      value.indexOf("@") > 64 ||
      !emailPattern.test(value)
    )
      return "Use an email address like you@company.com.";
  }
  return "";
}
export async function submit(data: Record<string, string>) {
  if (!wp && !/^https:\/\/formspree\.io\/f\/[\w-]+$/.test(site.endpoint))
    return "missing";
  try {
    if (wp && new URL(site.endpoint, location.href).origin !== location.origin)
      return "missing";
    const response = await fetch(site.endpoint, {
      method: "POST",
      headers: {
        ...(wp ? { "X-Claims-Form": "audit" } : {}),
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(20000),
    });
    if (response.status === 429) return "limited";
    if (wp)
      return response.ok && (await response.json())?.success === true
        ? "success"
        : "failure";
    return response.ok ? "success" : "failure";
  } catch {
    return "failure";
  }
}
