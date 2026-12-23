"use client";

import { useSyncExternalStore } from "react";
import type { Outlet } from "@/content/types";
import { type Dictionary, fill } from "@/i18n";
import { formatTime, openStatus } from "@/lib/hours";

const subscribeMinute = (listener: () => void) => {
  const timer = window.setInterval(listener, 20_000);
  return () => window.clearInterval(timer);
};
const thisMinute = () => Math.floor(Date.now() / 60_000);

/** "Open till 10:30 PM", from the visitor's side of the clock. Empty until the page is live. */
export function StatusLine({ hours, name, t }: { hours: Outlet["hours"]; name?: string; t: Dictionary }) {
  const minute = useSyncExternalStore(subscribeMinute, thisMinute, () => 0);
  if (!minute) return <p className="mt-1 min-h-6" />;
  const status = openStatus({ hours }, new Date(minute * 60_000));
  const text = {
    unknown: "",
    open: "until" in status ? fill(t.status.openTill, { time: formatTime(status.until) }) : "",
    "opens-today": "at" in status ? fill(t.status.opensAt, { time: formatTime(status.at) }) : "",
    "opens-later":
      status.state === "opens-later"
        ? fill(t.status.opensDay, { day: t.status.days[status.day], time: formatTime(status.at) })
        : "",
    closed: t.status.closed,
  }[status.state];
  return (
    <p className="mt-1 min-h-6 font-bold">
      {name && text ? `${name}: ` : ""}
      {text}
    </p>
  );
}
