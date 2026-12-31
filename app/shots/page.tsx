import { notFound } from "next/navigation";
import { Gallery } from "./gallery";

/** For making pictures on your own computer. It isn't part of the public site. */
export default function Shots() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Gallery />;
}
