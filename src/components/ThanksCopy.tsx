"use client";

import { useSyncExternalStore } from "react";
import { CheckCircle } from "@phosphor-icons/react";

type Copy = { label: string; title: string; text: string };

// Both forms land on /thankyou. ContactForm leaves a note in sessionStorage saying which one was
// sent, so the page shows the matching text; a direct visit gets the message text.
export const LEAD_KIND_KEY = "nautilo-lead";

const subscribeNever = () => () => {};
const readKind = () => {
  try {
    return sessionStorage.getItem(LEAD_KIND_KEY) === "review" ? "review" : "talk";
  } catch {
    return "talk";
  }
};

export default function ThanksCopy({ review, talk }: { review: Copy; talk: Copy }) {
  // null on the server and before hydration: the space is held so the page doesn't jump.
  const kind = useSyncExternalStore(subscribeNever, readKind, () => null);
  if (!kind) return <div aria-hidden className="min-h-[22rem]" />;
  const copy = kind === "review" ? review : talk;

  return (
    <div>
      <p
        className="rise inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 font-display text-sm font-semibold text-royal ring-1 ring-sand"
        style={{ "--i": 0 } as React.CSSProperties}
      >
        <CheckCircle size={18} weight="fill" className="text-cyan" aria-hidden />
        {copy.label}
      </p>
      <h1
        className="rise mt-6 font-display text-[clamp(2.4rem,5.6vw,4.5rem)] font-bold leading-[1.04] tracking-[-0.04em]"
        style={{ "--i": 1 } as React.CSSProperties}
      >
        {copy.title}
      </h1>
      <p
        className="rise mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate sm:text-xl"
        style={{ "--i": 2 } as React.CSSProperties}
      >
        {copy.text}
      </p>
    </div>
  );
}
