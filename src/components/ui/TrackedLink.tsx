"use client";

import type { ComponentProps } from "react";
import { type EventName, track } from "@/lib/analytics";

/** A link out of the site that counts as an event: an order, or directions to a shop. */
export function TrackedLink({
  event,
  props,
  ...link
}: ComponentProps<"a"> & { event: EventName; props?: Record<string, string> }) {
  return <a {...link} onClick={() => track(event, props)} />;
}
