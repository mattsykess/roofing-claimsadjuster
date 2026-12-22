import { fieldError } from "../formService";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BrandButton } from "./BrandButton";
import { CalendarCheck, CircleAlert } from "lucide-react";
import "./InspectionContact.css";

function inspectionError(input: HTMLInputElement | HTMLSelectElement) {
  const value = input.value.trim();
  switch (input.name) {
    case "firstname":
    case "lastname":
      if (!value)
        return input.name === "firstname"
          ? "Enter your first name."
          : "Enter your last name.";
      return fieldError("name", value) ? "Use letters (max 100)." : "";
    case "phone":
      return fieldError("phone", value) ? "Use a US phone number." : "";
    case "email":
      return fieldError("email", value) ? "Use a valid email address." : "";
    case "address":
      return value.length >= 4 && /\p{L}/u.test(value) && /\d/u.test(value)
        ? ""
        : "Enter number and street.";
    case "reason_for_inspection":
      return value ? "" : "Choose a reason.";
    default:
      return "";
  }
}
function InspectionForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  function check(input: EventTarget, editing = false) {
    if (
      !(
        input instanceof HTMLInputElement || input instanceof HTMLSelectElement
      ) ||
      !input.required
    )
      return;
    const name = input.name;
    if (editing && !errors[name]) return;
    const error = inspectionError(input);
    setErrors((prev) => ({ ...prev, [name]: error }));
  }
  function message(name: string) {
    return (
      <span
        className="inspection-error"
        aria-live="polite"
        aria-hidden={errors[name] ? undefined : true}
        id={"error-" + name}
      >
        {errors[name] && (
          <CircleAlert size={14} strokeWidth={2.5} aria-hidden />
        )}
        {errors[name]}
      </span>
    );
  }

  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const feedback = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status === "sent" || status === "error") {
      feedback.current?.focus({ preventScroll: true });
      feedback.current?.scrollIntoView({ block: "center" });
    }
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const fields = Array.from(
      form.querySelectorAll<HTMLInputElement | HTMLSelectElement>(
        "input[required],select[required]",
      ),
    );
    const issues = Object.fromEntries(
      fields.map((input) => [input.name, inspectionError(input)]),
    );
    setErrors(issues);
    const first = fields.find((input) => issues[input.name]);
    if (first) {
      first.focus();
      first.scrollIntoView({ block: "center" });
      return;
    }
    const data = new FormData(form);
    for (const field of fields) data.set(field.name, field.value.trim());
    setStatus("sending");
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      setStatus(response.ok ? "sent" : "error");
    } catch {
      setStatus("error");
    }
  }
  return (
    <div className="ir-enquiry">
      {status !== "sent" ? (
        <>
          <p>
            Complete the form, then choose an appointment in our booking
            calendar.
          </p>
          <form
            noValidate
            onBlur={(e) => check(e.target)}
            onChange={(e) => check(e.target, true)}
            onSubmit={submit}
            action="https://formspree.io/f/mbgrrzzy"
            method="post"
          >
            <div className="ir-enquiry-grid">
              <label>
                First name
                <input
                  name="firstname"
                  aria-invalid={!!errors.firstname}
                  aria-describedby={
                    errors.firstname ? "error-firstname" : undefined
                  }
                  type="text"
                  autoComplete="given-name"
                  required
                  maxLength={250}
                />
                {message("firstname")}
              </label>
              <label>
                Last name
                <input
                  name="lastname"
                  aria-invalid={!!errors.lastname}
                  aria-describedby={
                    errors.lastname ? "error-lastname" : undefined
                  }
                  type="text"
                  autoComplete="family-name"
                  required
                  maxLength={250}
                />
                {message("lastname")}
              </label>
              <label>
                Phone
                <input
                  name="phone"
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "error-phone" : undefined}
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={250}
                />
                {message("phone")}
              </label>
              <label>
                Email
                <input
                  name="email"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "error-email" : undefined}
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={250}
                />
                {message("email")}
              </label>
              <label>
                Property address
                <input
                  name="address"
                  aria-invalid={!!errors.address}
                  aria-describedby={
                    errors.address ? "error-address" : undefined
                  }
                  type="text"
                  autoComplete="street-address"
                  required
                  maxLength={250}
                />
                {message("address")}
              </label>
              <label>
                Reason for inspection
                <select
                  name="reason_for_inspection"
                  aria-invalid={!!errors.reason_for_inspection}
                  aria-describedby={
                    errors.reason_for_inspection
                      ? "error-reason_for_inspection"
                      : undefined
                  }
                  required
                >
                  <option value="">Please select</option>
                  <option>Recent hailstorm</option>
                  <option>Recent high winds or severe weather</option>
                  <option>Missing, lifted, or damaged shingles</option>
                  <option>Roof leak or active water intrusion</option>
                  <option>
                    Damaged gutters, siding, fascia, or roof vents
                  </option>
                  <option>
                    Neighbors are having storm-damaged roofs replaced
                  </option>
                  <option>Insurance company requested a roof inspection</option>
                  <option>Roof-replacement estimate</option>
                  <option>Roof-repair estimate</option>
                  <option>
                    Roof is old or nearing the end of its lifespan
                  </option>
                </select>
                {message("reason_for_inspection")}
              </label>
              <label>
                Insurance carrier (optional)
                <select name="insurance_carrier">
                  <option value="">Please select</option>
                  <option>AAA</option>
                  <option>Allstate</option>
                  <option>American Family</option>
                  <option>Auto-Owners</option>
                  <option>Cincinnati</option>
                  <option>Chubb</option>
                  <option>Country Financial</option>
                  <option>Erie</option>
                  <option>Farm Bureau</option>
                  <option>Farmers</option>
                  <option>GEICO</option>
                  <option>Grange</option>
                  <option>Hartford</option>
                  <option>Homesite</option>
                  <option>Liberty Mutual</option>
                  <option>National General</option>
                  <option>Nationwide</option>
                  <option>Progressive</option>
                  <option>Safeco</option>
                  <option>State Farm</option>
                  <option>Travelers</option>
                  <option>USAA</option>
                  <option>Other</option>
                  <option>Not insured</option>
                </select>
              </label>
            </div>
            <BrandButton icon={CalendarCheck} disabled={status === "sending"}>
              Book an Appointment
            </BrandButton>
            <p className="ir-enquiry-privacy">
              By submitting, you agree to be contacted about your project. Your
              information is kept private.
            </p>
            <div className="ir-sms-consent">
              <label className="ir-sms-consent-label">
                <input type="checkbox" name="sms_consent" value="yes" />
                <span>
                  I agree to receive text messages from Infinite Restorations.
                </span>
              </label>
              <p className="ir-sms-consent-disclosure">
                By providing your phone number, you agree to receive text
                messages from Infinite Restorations. Messaging frequency may
                vary. Message and data rates may apply. You can opt out at any
                time by texting STOP. Visit{" "}
                <a href="https://www.infiniterestorations.com/privacy-policy">
                  https://www.infiniterestorations.com/privacy-policy
                </a>{" "}
                for Privacy Policy and SMS terms.
              </p>
            </div>
            <p role="status">
              {status === "sending" && "Sending your request…"}
            </p>
            {status === "error" && (
              <div role="alert" ref={feedback} tabIndex={-1}>
                We couldn’t confirm your request. Please try again or call (847)
                807-8668.
              </div>
            )}
          </form>
        </>
      ) : (
        <div
          className="ir-enquiry-success"
          role="status"
          ref={feedback}
          tabIndex={-1}
        >
          <h3>Thank you! Your request has been received.</h3>
          <p>
            Choose an available date and time in our booking calendar to confirm
            your appointment.
          </p>
          <a
            className="ir-enquiry-book ir-action-button"
            href="https://calendly.com/ryan-infiniterenovations/30min"
            target="_blank"
            rel="noopener noreferrer"
          >
            Choose an appointment →
          </a>
          <p>Your schedule is confirmed after you choose an appointment</p>
        </div>
      )}
    </div>
  );
}
function OfficeMap() {
  return (
    <div className="inspection-map">
      <iframe
        title="Map of our office in Schaumburg"
        src="https://www.google.com/maps?q=1901+N.+Roselle+Rd.%2C+Schaumburg%2C+IL+60195&amp;output=embed"
        width="675"
        height="380"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      ></iframe>
      <a
        className="ir-contact-carousel-map-link"
        href="https://www.google.com/maps/search/?api=1&amp;query=1901+N.+Roselle+Rd.%2C+Schaumburg%2C+IL+60195"
        target="_blank"
        rel="noopener noreferrer"
      >
        Open in Google Maps ↗
      </a>
    </div>
  );
}

export function InspectionContact({ home = false }: { home?: boolean }) {
  return (
    <section
      id="contact"
      className={home ? "wrap inspection" : "wrap inspection contact-page"}
      tabIndex={-1}
    >
      <div className="inspection-panel">
        <div className="inspection-intro">
          {!home && <p className="contact-eyebrow">Let?s Talk</p>}
          <h2>Want a No Hassle 100% Satisfaction Guarantee?</h2>
          <p>
            Let's start your project. At Infinite Restorations, we keep your
            roof in good shape for years.
          </p>
        </div>
        <div className="inspection-columns">
          <InspectionForm />
          <div className="inspection-office">
            <h3>Let’s get in touch</h3>
            <p>
              Talk with our team about your roofing, exterior, or storm damage
              project.
            </p>
            <dl>
              <dt>Phone</dt>
              <dd>
                <a href="tel:+18478078668">(847) 807-8668</a>
              </dd>
              <dt>Our Office</dt>
              <dd>1901 N. Roselle Rd., Schaumburg, IL 60195</dd>
              <dt>Business Hours</dt>
              <dd>
                Monday – Friday: 9:00 AM – 5:00 PM
                <br />
                Saturday – Sunday: Closed
              </dd>
            </dl>
            <OfficeMap />
          </div>
        </div>
      </div>
    </section>
  );
}
