import { Database, Globe2, ShieldCheck, Sparkle } from "lucide-react";
import { useTranslation } from "react-i18next";

const icons = [Sparkle, Database, Globe2, ShieldCheck];
const logicIcons = [Database, Sparkle, ShieldCheck, Globe2, Database];

type LogicSection = {
  title: string;
  body: string;
};

export default function AboutPage() {
  const { t } = useTranslation();
  const items = t("about.items", { returnObjects: true }) as string[];
  const logicSections = t("about.logicSections", { returnObjects: true }) as LogicSection[];

  return (
    <section className="grid gap-6">
      <article className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">RollerIntel</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-white">{t("about.title")}</h1>
        <p className="mt-4 max-w-3xl text-white/65">{t("about.description")}</p>
      </article>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {items.map((item, index) => {
          const Icon = icons[index] ?? Sparkle;

          return (
            <article key={item} className="rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-5 backdrop-blur">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-200">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-5 text-base leading-7 text-white/75">{item}</p>
            </article>
          );
        })}
      </div>

      <article className="rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur xl:p-8">
        <p className="text-xs uppercase tracking-[0.3em] text-cyan-200/65">{t("about.logicTitle")}</p>
        <h2 className="mt-3 text-3xl font-semibold text-white">{t("about.logicTitle")}</h2>
        <p className="mt-4 max-w-4xl text-white/65">{t("about.logicIntro")}</p>

        <div className="mt-6 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {logicSections.map((section, index) => {
            const Icon = logicIcons[index] ?? Sparkle;

            return (
              <article
                key={section.title}
                className="rounded-[1.75rem] border border-white/10 bg-slate-950/60 p-5 backdrop-blur transition hover:border-cyan-300/20"
              >
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-400/10 text-cyan-200">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{section.title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/72">{section.body}</p>
              </article>
            );
          })}
        </div>
      </article>

      <article className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 backdrop-blur xl:p-8">
        <h2 className="text-xl font-semibold text-white">{t("about.contactTitle")}</h2>
        <p className="mt-3 text-base leading-7 text-white/75">{t("about.contactValue")}</p>
      </article>
    </section>
  );
}
