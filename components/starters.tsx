"use client";

import Link from "next/link";
import { saveMessage } from "@/lib/start-enquiry";

export function Starters({ lines }: { lines: string[] }) {
  return (
    <ul className="starters">
      {lines.map((line) => (
        <li key={line}>
          <Link className="starter bubble" href="/contact" onClick={() => saveMessage(line)}>{line}</Link>
        </li>
      ))}
    </ul>
  );
}
