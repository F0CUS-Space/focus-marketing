export type Enquiry = { name: string; email: string; message: string };

export const limits = { name: 120, email: 200, message: 5000 };

/** Key used to carry the hero message to the contact page in this browser tab. */
export const messageKey = "enquiry-message";

export function validate(e: Enquiry): Partial<Record<keyof Enquiry, string>> {
  const errors: Partial<Record<keyof Enquiry, string>> = {};
  if (!e.name) errors.name = "Enter your name.";
  else if (e.name.length > limits.name) errors.name = `Use ${limits.name} characters or fewer.`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email) || e.email.length > limits.email)
    errors.email = "Enter an email address we can reply to, like name@example.com.";
  if (!e.message) errors.message = "Tell us what you're working on.";
  else if (e.message.length > limits.message) errors.message = `Use ${limits.message} characters or fewer.`;
  return errors;
}
