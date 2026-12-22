import { Turnstile } from "./Turnstile";
import { useCooldown } from "../useCooldown";
import {
  useEffect,
  useState,
  useId,
  type SubmitEvent,
  type ClipboardEvent,
} from "react";
import { LockKeyhole } from "lucide-react";
import { site, wp } from "../config/site";
import { consent } from "../data/content";
import { fieldError, submit, limits, type Field } from "../formService";
import { BrandButton } from "./BrandButton";
const clean = (value: string) =>
  value
    .replace(/[^0-9()+ .-]/g, "")
    .trimStart()
    .replace(/(?!^)\+/g, "");
function filterPhoneInput(input: HTMLInputElement) {
  const value = clean(input.value);
  if (value === input.value) return;
  const caret = clean(
    input.value.slice(0, input.selectionStart ?? input.value.length),
  ).length;
  input.value = value;
  input.setSelectionRange(caret, caret);
}

export function ClaimAuditForm() {
  const id = useId();
  const [ready, setReady] = useState(!wp);
  useEffect(() => setReady(true), []);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState("idle");
  const [detailLength, setDetailLength] = useState(0);
  function paste(
    event: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) {
    const input = event.currentTarget;
    const name = input.name as Field;
    const text = event.clipboardData.getData("text/plain");
    const next =
      input.value.slice(0, input.selectionStart ?? 0) +
      text +
      input.value.slice(input.selectionEnd ?? 0);
    if (next.length <= limits[name]) return;
    event.preventDefault();
    if (name === "phone" && clean(next).length <= limits.phone) {
      input.value = clean(next);
      setErrors((previous) => ({
        ...previous,
        phone: fieldError("phone", input.value),
      }));
      return;
    }
    setErrors((previous) => ({
      ...previous,
      [name]: "Paste skipped. Use at most " + limits[name] + " characters.",
    }));
  }
  const cooldown = useCooldown();
  const [token, setToken] = useState("");
  const [challenge, setChallenge] = useState(0);
  const waitingForToken = Boolean(site.turnstile && !token);
  const busy = state === "sending";
  async function send(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || cooldown.seconds || waitingForToken) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(
      Array.from(new FormData(form), ([key, value]) => [
        key,
        String(value).trim(),
      ]),
    );
    const issues = Object.fromEntries(
      (Object.keys(limits) as Field[]).map((name) => [
        name,
        fieldError(name, data[name]),
      ]),
    );
    setErrors(issues);
    const first = Object.keys(issues).find((name) => issues[name]);
    if (first || data._gotcha) {
      setState("invalid");
      if (first)
        form.querySelector<HTMLInputElement>('[name="' + first + '"]')?.focus();
      return;
    }
    setState("sending");
    if (site.turnstile) data["cf-turnstile-response"] = token;
    const result = await submit({ ...data, source: "main" });
    if (result === "success" || result === "limited") cooldown.start();
    if (site.turnstile) {
      setToken("");
      setChallenge((n) => n + 1);
    }
    setState(result);
  }
  function field(
    name: Field,
    label: string,
    type: string,
    placeholder: string,
  ) {
    function check(value: string) {
      setErrors((previous) => ({
        ...previous,
        [name]: fieldError(name, value),
      }));
    }
    return (
      <div>
        <label htmlFor={id + name}>{label}</label>
        <input
          id={id + name}
          name={name}
          maxLength={limits[name]}
          onPaste={paste}
          required
          type={type}
          autoComplete={type === "text" ? "name" : type}
          placeholder={placeholder}
          onBlur={(event) => check(event.currentTarget.value)}
          onChange={(event) => {
            if (type === "tel") filterPhoneInput(event.currentTarget);
            if (name in errors) check(event.currentTarget.value);
          }}
          aria-invalid={!!errors[name]}
          aria-describedby={id + name + "err"}
        />
        <small aria-live="polite" id={id + name + "err"}>
          {errors[name]}
        </small>
      </div>
    );
  }
  return (
    <div id="claim-audit" className="panel form text-ink" tabIndex={-1}>
      <h2>Get your free claim audit</h2>
      {state !== "success" && (
        <form noValidate onSubmit={send} aria-busy={busy}>
          {field("name", "Full name", "text", "Your full name")}
          {field("phone", "Mobile number", "tel", "(555) 555-0123")}
          {field("email", "Work email", "email", "you@company.com")}

          <label>
            Additional claim information (optional)
            <textarea
              name="details"
              rows={3}
              maxLength={limits.details}
              onPaste={paste}
              aria-invalid={!!errors.details}
              aria-describedby={id + "detailsInfo"}
              onChange={(event) => {
                setDetailLength(event.currentTarget.value.length);
                if (errors.details)
                  setErrors((previous) => ({ ...previous, details: "" }));
              }}
            />
          </label>
          <div
            id={id + "detailsInfo"}
            className="text-right text-xs text-muted"
          >
            <small aria-live="polite">{errors.details}</small> {detailLength} /{" "}
            {limits.details}
          </div>
          <input hidden tabIndex={-1} autoComplete="off" name="_gotcha" />
          <div className="text-center">
            {site.turnstile && <Turnstile key={challenge} onToken={setToken} />}
            {cooldown.seconds > 0 && (
              <p className="text-sm">
                Please wait {cooldown.seconds}s before sending another request.
                You can also call <a href={site.tel}>{site.phone}</a>.
              </p>
            )}
            <BrandButton
              disabled={
                !ready || busy || cooldown.seconds > 0 || waitingForToken
              }
            >
              {busy
                ? "Sending…"
                : waitingForToken
                  ? "Verify to continue"
                  : "Get my free claim audit"}
            </BrandButton>
          </div>
          <p className="text-xs leading-relaxed text-muted">
            <LockKeyhole size={14} className="inline" />{" "}
            {wp
              ? "By submitting, you request a call or email from Infinite Claims Adjusters about your audit. Please omit homeowner and policy details."
              : consent}{" "}
            {site.privacy && <a href={site.privacy}>Privacy policy</a>}
          </p>
        </form>
      )}
      <div role="status">
        {state === "success" && (
          <>
            Thank you! Your request has been submitted. Our team will contact
            you shortly.
            {/^https:\/\//.test(site.booking) && (
              <BrandButton href={site.booking}>Schedule a call</BrandButton>
            )}
          </>
        )}
        {state === "invalid" &&
          Object.values(errors).some(Boolean) &&
          "Please check the highlighted fields."}
        {state === "missing" && (
          <>
            Online requests are unavailable. Please call{" "}
            <a href={site.tel}>{site.phone}</a>.
          </>
        )}
        {state === "limited" && (
          <p>
            Too many requests. Your information is still here. Please try again
            later.
          </p>
        )}
        {state === "failure" && (
          <>
            We couldn't send your request. Please try again or call us at{" "}
            <a href={site.tel}>{site.phone}</a>.
          </>
        )}
      </div>
    </div>
  );
}
