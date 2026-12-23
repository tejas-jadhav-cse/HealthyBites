import type { Metadata } from "next";
import { FranchiseForm } from "@/components/franchise/FranchiseForm";
import { StateMap } from "@/components/map/FlatMap";
import { Shove } from "@/components/motion/Shove";
import { Later } from "@/components/motion/Later";
import { OrderSection } from "@/components/ui/OrderSection";
import { PageHero } from "@/components/ui/PageHero";
import { Spikes, Zig } from "@/components/ui/Shapes";
import { ShotView } from "@/components/ui/ShotView";
import { Title } from "@/components/ui/Title";
import { shots } from "@/content/shots";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/franchise">): Promise<Metadata> {
  const { locale, t } = await loadPage(params);
  return pageMetadata({
    locale,
    path: "/franchise",
    title: t.meta.franchiseTitle,
    description: t.meta.franchiseDescription,
  });
}

export default async function FranchisePage({ params }: PageProps<"/[lang]/franchise">) {
  const { locale, t, content } = await loadPage(params);
  const f = t.franchisePage;
  return (
    <>
      <PageHero shot={shots.partner} lines={f.lines} text={f.text} sticker={{ text: f.sticker, href: "#form" }} />
      <div data-light className="overflow-x-clip bg-cream text-night">
        <section className="px-gutter pt-section">
          <Title lines={f.title} size="big" className="text-forest" />
          <div className="mt-12 grid items-center gap-12 md:mt-[5vw] lg:grid-cols-12 lg:gap-6">
            <div className="grid gap-9 lg:col-span-5">
              {f.blocks.map((block) => (
                <div key={block.title}>
                  <h3 className="sub text-sub2">{block.title}</h3>
                  <p data-reveal="text" className="mt-2 max-w-[30em]">
                    {block.text}
                  </p>
                </div>
              ))}
            </div>
            <div className="relative lg:col-span-6 lg:col-start-7">
              <StateMap outlets={content.outlets} label={t.teaser.map} className="w-full" />
              <Zig shape="e" origin="0 0" className="right-[2%] bottom-[2%] w-[24%] text-lime" />
            </div>
          </div>
        </section>
        <Spikes className="mt-[clamp(2.5rem,5vw,6rem)] text-lime" />
        <div className="bg-lime px-5 pt-6 pb-[clamp(3.5rem,7vw,8rem)] text-center">
          <Title lines={f.band} size="huge" />
        </div>
        <section id="form" className="px-gutter py-section">
          <Title lines={f.formTitle} size="big" />
          <div className="mt-10 grid gap-12 md:mt-[4vw] lg:grid-cols-12 lg:gap-6">
            <div className="grid content-start gap-5 lg:col-span-5">
              {f.long.map((text) => (
                <p key={text} data-reveal="text">
                  {text}
                </p>
              ))}
              <p data-placeholder className="font-bold">
                [{f.terms}]
              </p>
            </div>
            <div className="lg:col-span-6 lg:col-start-7">
              <FranchiseForm t={t} />
            </div>
          </div>
        </section>
      </div>
      <section className="overflow-x-clip pt-section text-center">
        <Title lines={f.collage} size="huge" className="px-5 text-lime" />
        <Shove className="mx-gutter mt-12 grid grid-cols-3 gap-3 md:mt-[5vw] md:grid-cols-5 md:gap-[2vw]">
          {shots.customers.slice(0, 5).map((shot, i) => (
            <div key={shot.label} data-reveal="up" className={i > 2 ? "max-md:hidden" : ""}>
              <div className={i % 2 ? "translate-y-8 md:translate-y-[4vw]" : ""}>
                <div data-shove className="relative aspect-[174/267] overflow-hidden rounded-small">
                  <ShotView shot={shot} sizes="(min-width: 48rem) 17vw, 30vw" tone={i % 3 === 1 ? "lime" : "forest"} />
                </div>
              </div>
            </div>
          ))}
        </Shove>
        <Spikes className="mt-16 text-cream md:mt-[7vw]" />
      </section>
      <Later>
        <OrderSection locale={locale} t={t} content={content} />
      </Later>
    </>
  );
}
