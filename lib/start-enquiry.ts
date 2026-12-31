import { messageKey } from "./enquiry";

/** Keeps the message in this tab's session storage, never in the URL. */
export function saveMessage(message: string) {
  try {
    if (message) sessionStorage.setItem(messageKey, message);
  } catch {
    // Storage can be blocked; the contact page still works, just empty.
  }
}
