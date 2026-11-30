"use server";

export type EnquiryField = "name" | "email" | "phone" | "city" | "message" | "consent";

export type EnquiryState = {
  status: "idle" | "error" | "success";
  attempt: number;
  name?: string;
  errors?: Partial<Record<EnquiryField, string>>;
  values?: Record<string, string>;
};

const LIMITS = { name: 120, email: 200, phone: 40, city: 120, type: 40, message: 4000 } as const;

/**
 * Validates a project enquiry.
 *
 * TODO(launch): deliver the enquiry (email provider, CRM or inbox). Nothing is
 * stored or sent yet — this placeholder only validates and acknowledges.
 */
export async function submitEnquiry(prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const get = (k: keyof typeof LIMITS) => String(form.get(k) ?? "").trim().slice(0, LIMITS[k]);
  const values = {
    name: get("name"),
    email: get("email"),
    phone: get("phone"),
    city: get("city"),
    type: get("type"),
    message: get("message"),
  };

  const errors: Partial<Record<EnquiryField, string>> = {};
  if (!values.name) errors.name = "Enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = "Enter an email address, like name@example.com.";
  if (values.phone && !/^[+()\d\s-]{6,}$/.test(values.phone)) errors.phone = "Use digits, spaces, brackets or + for the phone number.";
  if (values.message.length < 10) errors.message = "Tell us a little about the room — a sentence is enough.";
  if (!form.get("consent")) errors.consent = "Tick the box so we can reply to you.";

  if (Object.keys(errors).length) {
    return { status: "error", attempt: prev.attempt + 1, errors, values };
  }

  return { status: "success", attempt: prev.attempt + 1, name: values.name.split(/\s+/)[0] };
}
