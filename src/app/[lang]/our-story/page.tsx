import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Later } from "@/components/motion/Later";
import { OrderSection } from "@/components/ui/OrderSection";
import { PageHero } from "@/components/ui/PageHero";
import { Scatter } from "@/components/ui/Scatter";
import { Spark, Spikes, Zig } from "@/components/ui/Shapes";
import { ShotView } from "@/components/ui/ShotView";
import { Sticker } from "@/components/ui/Sticker";
import { Title, TitleLines } from "@/components/ui/Title";
import { shots } from "@/content/shots";
import { localePath } from "@/i18n";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/our-story">): Promise<Metadata> {
  const { locale, t } = await loadPage(params);
  return pageMetadata({
    locale,
    path: "/our-story",
    title: t.meta.storyTitle,
    description: t.meta.storyDescription,
  });
}

export default async function StoryPage({ params }: PageProps<"/[lang]/our-story">) {
  const { locale, t, content } = await loadPage(params);
  const s = t.storyPage;
  const doors = [
    ["/franchise", s.links.franchise, shots.partner, -5.2],
    ["/outlets", s.links.outlets, shots.outlets, 2],
    ["/menu", s.links.menu, shots.storyWork[2], 5],
  ] as const;

  return (
    <>
      <PageHero shot={shots.story} lines={s.lines} text={s.text} />
      <div data-light className="overflow-x-clip bg-cream text-night" style={{ "--spark": "var(--color-forest)" } as CSSProperties}>
        <section className="grid gap-12 px-gutter pt-section lg:grid-cols-12 lg:gap-6">
          <div className="relative lg:col-span-7">
            <Title lines={s.title} size="big" className="text-forest" />
            <p data-reveal="title" className="sub mt-6 text-sub2 md:mt-[2vw]">
              <TitleLines lines={s.head} />
            </p>
            <div data-reveal="pop" className="mt-10 ml-2 md:mt-[3vw] md:ml-[3.6vw]">
              <Sticker href="#order">{t.hero.sticker}</Sticker>
            </div>
            <Zig shape="e" origin="0 0" className="right-[8%] bottom-[-3vw] w-[11vw] text-lime max-lg:hidden" />
          </div>
          <div className="grid content-start gap-5 lg:col-span-5 lg:col-start-8">
            {s.paragraphs.map((text) => (
              <p key={text} data-reveal="text" className={text.startsWith("[") ? "font-bold" : undefined}>
                {text}
              </p>
            ))}
          </div>
        </section>

        <div className="pt-[clamp(4rem,8vw,9rem)]">
          <Scatter shots={shots.customers.slice(0, 7)} look="cream" />
        </div>

        <section className="grid gap-14 px-gutter pt-[clamp(4rem,6vw,8rem)] lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-6">
            <Title lines={s.workTitle} className="text-forest" />
            <div data-reveal="up" className="relative mt-8 aspect-[4/5] overflow-hidden rounded-card md:mt-[2.6vw] lg:max-w-[34vw]">
              <ShotView shot={shots.storyWork[0]} sizes="(min-width: 64rem) 34vw, 90vw" />
            </div>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <Title lines={s.photos} />
            <p data-reveal="text" className="mt-6 md:mt-[2.6vw]">
              {s.workText}
            </p>
            <div data-reveal="up" className="relative mt-8 aspect-[4/3] overflow-hidden rounded-card">
              <ShotView shot={shots.storyWork[1]} sizes="(min-width: 64rem) 34vw, 90vw" tone="lime" />
            </div>
            <div data-reveal="pop" className="mt-10">
              <Sticker href="#order" turn={3.5}>
                {t.hero.sticker}
              </Sticker>
            </div>
          </div>
        </section>
        <Spikes cut={1} className="mt-[clamp(3rem,5vw,6rem)] text-lime" />
      </div>

      <section data-light className="-mt-px overflow-x-clip bg-cream text-night" style={{ "--spark": "var(--color-night)" } as CSSProperties}>
        {/* The lime stops short, so the photos hang into the cream. */}
        <div className="relative">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-[7rem] bg-lime md:bottom-[9vw]" />
          <Spark side="a" on className="right-auto! bottom-auto! top-[2vw] left-[4vw] text-yellow max-md:hidden" />
          <ul className="relative mx-gutter grid gap-16 pt-6 max-sm:max-w-72 max-sm:mx-auto sm:grid-cols-3 sm:gap-[6vw]">
            {doors.map(([path, name, shot, turn], i) => (
              <li key={path} data-reveal="up" className="text-center" style={{ "--wait": `${i * 0.08}s` } as CSSProperties}>
                <h2 className="sub text-sub2">{name}</h2>
                <Link href={localePath(locale, path)} tabIndex={-1} aria-hidden="true" className="relative mt-4 block aspect-[3/4.2] overflow-hidden rounded-card">
                  <ShotView shot={shot} sizes="(min-width: 40rem) 24vw, 18rem" />
                </Link>
                <div className="relative z-10 -mt-7">
                  <Sticker href={localePath(locale, path)} turn={turn}>
                    {s.go}
                    <span className="sr-only">: {name}</span>
                  </Sticker>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Later>
        <OrderSection locale={locale} t={t} content={content} />
      </Later>
    </>
  );
}
