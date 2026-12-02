"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Link from "next/link";
import { track } from "@vercel/analytics";
import NautilusLoader from "@/components/NautilusLoader";
import { useLocale } from "@/i18n/LocaleProvider";

type Status = "idle" | "sending" | "sent" | "error";
type Variant = "talk" | "review";

const subscribeNever = () => () => {};


export default function ContactForm({ variant = "talk" }: { variant?: Variant }) {
  const [status, setStatus] = useState<Status>("idle");
  // False until React has hydrated, so the form can never submit natively.
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  const { t, href, lang } = useLocale();
  const form = t.form;
  const text = form[variant];
  // The form's height when sent, so the thank-you panel takes its exact place.
  const [height, setHeight] = useState<number>();
  // 0 to 1: the nautilus chambers light up one by one before the thanks appear.
  const [fill, setFill] = useState(0);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (status !== "sent") return;
    panel.current?.focus();
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1400;
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = duration ? Math.min(1, (now - start) / duration) : 1;
      setFill(progress);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [status]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = event.currentTarget;
    const data = new FormData(target);
    setStatus("sending");

    // The server saves the lead and emails the team (see app/api/lead). On success the form
    // turns into a thank-you panel in place; each lead is counted in the leads table.
    // `page` records where the form was sent from, so each lead shows which page brought it.
    const page = window.location.pathname;
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variant,
          lang,
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          listing: data.get("listing"),
          website: data.get("website"),
          page,
        }),
      });
      if (!response.ok) throw new Error(`Lead request failed: ${response.status}`);
      setHeight(target.offsetHeight);
      setStatus("sent");
      // Custom event for Vercel Web Analytics (shown on plans that include custom events).
      track("Lead", { type: variant, page, lang });
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div
        ref={panel}
        role="status"
        tabIndex={-1}
        style={{ minHeight: height }}
        className="flex flex-col items-center justify-center rounded-2xl bg-white/5 p-8 text-center ring-1 ring-white/15 focus:outline-none"
      >
        {/* Cream circle so the blue shell stays visible on both the dark and the blue card. */}
        <span className="rounded-full bg-offwhite p-5">
          <NautilusLoader progress={fill} className="block h-20 w-20" />
        </span>
        {fill >= 1 && (
          <>
            <p className="rise mt-6 font-display text-2xl font-semibold text-cyan">{text.sentTitle}</p>
            <p className="rise mt-3 max-w-sm text-offwhite/80" style={{ "--i": 1 } as React.CSSProperties}>
              {text.sentText}
            </p>
          </>
        )}
      </div>
    );
  }

  const field =
    "w-full rounded-xl bg-white/8 px-4 py-3.5 text-offwhite ring-1 ring-white/25 transition-shadow duration-150 placeholder:text-offwhite/60 focus:outline-none focus:ring-2 focus:ring-cyan";
  const label = "mb-2 block text-sm font-medium text-offwhite";

  return (
    <form method="post" onSubmit={handleSubmit} className="relative space-y-5">
      {/* Left empty by people (it's hidden); bots that fill it are ignored by the server. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${variant}-website`}>Website</label>
        <input id={`${variant}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor={`${variant}-name`} className={label}>
          {form.name}
        </label>
        <input id={`${variant}-name`} name="name" required autoComplete="name" className={field} />
      </div>
      <div>
        <label htmlFor={`${variant}-email`} className={label}>
          {form.email}
        </label>
        <input
          id={`${variant}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          className={field}
        />
      </div>
      {variant === "review" ? (
        <div>
          <label htmlFor="review-listing" className={label}>
            {form.listing}
          </label>
          <input
            id="review-listing"
            name="listing"
            type="url"
            required
            placeholder="https://www.amazon.com/dp/..."
            className={field}
          />
        </div>
      ) : (
        <div>
          <label htmlFor="talk-message" className={label}>
            {form.message}
          </label>
          <textarea
            id="talk-message"
            name="message"
            required
            rows={4}
            placeholder={form.messagePlaceholder}
            className={field}
          />
        </div>
      )}
      <button
        type="submit"
        disabled={!ready || status === "sending"}
        className="w-full rounded-full bg-cyan px-6 py-4 font-display font-semibold text-graphite transition-transform duration-150 ease-out active:scale-[0.98] disabled:opacity-70"
      >
        {status === "sending" ? form.sending : text.button}
      </button>
      {status === "error" && (
        <p role="alert" className="text-sm text-apricot">
          {text.error} {form.retry} nautilostd@gmail.com.
        </p>
      )}
      <p className="text-sm text-offwhite/75">
        {form.privacyBefore}{" "}
        <Link href={href("/privacy")} className="underline underline-offset-4 hover:text-cyan">
          {form.privacyLink}
        </Link>
        .
      </p>
    </form>
  );
}
