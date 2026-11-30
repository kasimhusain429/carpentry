"use client";

import { useActionState, type ReactNode } from "react";
import { submitEnquiry, type EnquiryField, type EnquiryState } from "@/app/actions";
import { enquiry } from "@/lib/content";
import { Btn } from "../ui";

const initial: EnquiryState = { status: "idle", attempt: 0 };

function Row({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: readonly string[];
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className={`form__row ${error ? "has-error" : ""}`}>
      <label className="form__label" htmlFor={id}>
        {label.map((l, i) => (
          <span key={l} style={{ paddingLeft: i ? "0.9em" : undefined }}>
            {l}
          </span>
        ))}
      </label>
      <div className="form__field">
        {children}
        {error && (
          <p className="form__err" id={`${id}-err`}>
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default function EnquiryForm() {
  const [state, action, pending] = useActionState(submitEnquiry, initial);
  const err = (k: EnquiryField) => state.errors?.[k];
  const v = (k: string) => state.values?.[k] ?? "";
  const described = (k: EnquiryField) => (err(k) ? `${k}-err` : undefined);

  if (state.status === "success") {
    return (
      <div className="form__done" role="status">
        <p className="form__done-title">Thank you, {state.name}.</p>
        <p className="form__done-text">Your enquiry has been received.</p>
      </div>
    );
  }

  const count = state.errors ? Object.keys(state.errors).length : 0;

  return (
    <form key={state.attempt} action={action} className="form" noValidate>
      {count > 0 && (
        <p className="form__summary" role="alert">
          {count === 1 ? "One detail needs another look." : `${count} details need another look.`}
        </p>
      )}
      <Row id="name" label={["Full", "Name"]} error={err("name")}>
        <input id="name" name="name" className="form__input" placeholder="Your name" autoComplete="name" defaultValue={v("name")} aria-invalid={!!err("name")} aria-describedby={described("name")} />
      </Row>
      <Row id="email" label={["Email", "Address"]} error={err("email")}>
        <input id="email" name="email" type="email" className="form__input" placeholder="you@email.com" autoComplete="email" defaultValue={v("email")} aria-invalid={!!err("email")} aria-describedby={described("email")} />
      </Row>
      <Row id="phone" label={["Phone", "(optional)"]} error={err("phone")}>
        <input id="phone" name="phone" type="tel" className="form__input" placeholder="Phone number" autoComplete="tel" defaultValue={v("phone")} aria-invalid={!!err("phone")} aria-describedby={described("phone")} />
      </Row>
      <Row id="city" label={["Town", "or City"]}>
        <input id="city" name="city" className="form__input" placeholder="Where is the room?" autoComplete="address-level2" defaultValue={v("city")} />
      </Row>

      <fieldset className="form__row form__types">
        <legend className="form__label">
          <span>Project</span>
          <span style={{ paddingLeft: "0.9em" }}>Type</span>
        </legend>
        <div className="form__chips">
          {enquiry.projectTypes.map((t) => (
            <label key={t} className="chip">
              <input type="radio" name="type" value={t} defaultChecked={v("type") === t} />
              <span>{t}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <Row id="message" label={["About", "the Room"]} error={err("message")}>
        <textarea
          id="message"
          name="message"
          rows={3}
          className="form__input form__input--area"
          placeholder="The space, and what you have in mind"
          defaultValue={v("message")}
          aria-invalid={!!err("message")}
          aria-describedby={described("message")}
        />
      </Row>

      <div className="form__end">
        <label className={`form__consent ${err("consent") ? "has-error" : ""}`}>
          <input type="checkbox" name="consent" value="yes" aria-describedby={described("consent")} />
          <span>{enquiry.consent}</span>
        </label>
        {err("consent") && (
          <p className="form__err" id="consent-err">
            {err("consent")}
          </p>
        )}
        <Btn type="submit" variant="dark" className="form__submit" disabled={pending}>
          {pending ? "Sending" : enquiry.button}
        </Btn>
      </div>
    </form>
  );
}
