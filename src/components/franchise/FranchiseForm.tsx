"use client";

import { type CSSProperties, type FormEvent, useId, useState } from "react";
import { Roll } from "@/components/ui/Roll";
import { Spark } from "@/components/ui/Shapes";
import type { Dictionary } from "@/i18n";
import { track } from "@/lib/analytics";
import { type LeadErrors, parseLead } from "@/lib/lead";

type State = "idle" | "sending" | "sent" | "failed" | "not-connected";
type Field = "name" | "city" | "phone" | "email";

/** The form is much taller than the thank-you line, so bring that line to the reader. */
const present = (node: HTMLElement | null) => {
  node?.focus({ preventScroll: true });
  node?.scrollIntoView({ block: "center" });
};

export function FranchiseForm({ t }: { t: Dictionary }) {
  const f = t.franchisePage.form;
  const id = useId();
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<LeadErrors>({});

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const found = parseLead(values).errors;
    setErrors(found);
    const firstBad = (["name", "city", "phone", "email"] as const).find((key) => found[key]);
    if (firstBad) {
      (form.elements.namedItem(firstBad) as HTMLInputElement | null)?.focus();
      return;
    }

    setState("sending");
    try {
      const response = await fetch("/api/franchise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (response.ok) {
        track("franchise_submit");
        setState("sent");
      } else {
        setState(response.status === 503 ? "not-connected" : "failed");
      }
    } catch {
      setState("failed");
    }
  }

  if (state === "sent") {
    return (
      <p ref={present} tabIndex={-1} role="status" className="sub rounded-card bg-lime p-10 text-sub1 outline-none">
        {f.sent}
      </p>
    );
  }

  // Fields sit in Counter Forest, because white is kept for product cards.
  const box = "block min-h-14 w-full rounded-small bg-forest px-5 text-lg text-cream";
  const field = (name: Field, type: string, autoComplete: string) => (
    <div>
      <label htmlFor={`${id}-${name}`} className="mb-1.5 block font-bold">
        {f[name]}
      </label>
      <input
        id={`${id}-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        onChange={() => errors[name] && setErrors({ ...errors, [name]: undefined })}
        aria-invalid={errors[name] ? true : undefined}
        aria-describedby={errors[name] ? `${id}-${name}-error` : undefined}
        className={box}
      />
      {errors[name] ? (
        <p id={`${id}-${name}-error`} className="mt-1.5 font-bold">
          ↑ {f.errors[name]}
        </p>
      ) : null}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      {field("name", "text", "name")}
      {field("city", "text", "address-level2")}
      {field("phone", "tel", "tel")}
      {field("email", "email", "email")}
      <fieldset>
        <legend className="mb-1.5 font-bold">{f.space}</legend>
        <div className="flex gap-2">
          {(["yes", "no"] as const).map((value) => (
            <label
              key={value}
              className="press flex min-h-12 items-center rounded-full bg-lime px-6 font-bold has-checked:bg-night has-checked:text-lime has-focus-visible:outline-3 has-focus-visible:outline-offset-3"
            >
              <input type="radio" name="space" value={value} className="sr-only" />
              <Roll>{f[value]}</Roll>
            </label>
          ))}
        </div>
      </fieldset>
      {/* Bots fill this in; people never see it. */}
      <div aria-hidden="true" className="absolute -left-[999rem]">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="submit" disabled={state === "sending"} className="sticker ml-1 disabled:opacity-60" style={{ "--turn": "-4deg", "--spark": "var(--color-forest)" } as CSSProperties}>
          <Spark side="a" />
          <Roll>{state === "sending" ? f.sending : f.send}</Roll>
          <Spark side="b" />
        </button>
        <p className="max-w-64 text-sm">{f.privacy}</p>
      </div>
      <p role="alert" className="font-bold empty:hidden">
        {state === "failed" ? f.failed : state === "not-connected" ? f.notConnected : ""}
      </p>
    </form>
  );
}
