"use client";

import { useRouter } from "next/navigation";
import { limits } from "@/lib/enquiry";
import { saveMessage } from "@/lib/start-enquiry";

/** One-line start to an enquiry. Used in the hero and at the end of the chat. */
export function AskBar({ id, label, placeholder, button }: { id: string; label: string; placeholder: string; button: string }) {
  const router = useRouter();
  return (
    <form
      className="ask bubble"
      action="/contact"
      onSubmit={(e) => {
        e.preventDefault();
        saveMessage(e.currentTarget.querySelector("input")!.value.trim());
        router.push("/contact");
      }}
    >
      <label htmlFor={id}>{label}</label>
      <div className="ask-row">
        <input id={id} type="text" maxLength={limits.message} placeholder={placeholder} autoComplete="off" />
        <button className="button">{button}</button>
      </div>
    </form>
  );
}
