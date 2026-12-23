import Image from "next/image";
import { logo } from "@/content/shots";

/** The owner's logo file, untouched. Always on cream or lime: its maroon parts vanish on dark green. */
export function Logo({ className = "", sizes, eager }: { className?: string; sizes: string; eager?: boolean }) {
  return (
    <Image src={logo.src} width={logo.width} height={logo.height} sizes={sizes} loading={eager ? "eager" : "lazy"} alt="Dhanavi’s Healthy Bites" className={className} />
  );
}
