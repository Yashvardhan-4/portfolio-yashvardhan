import { MonumentalHero } from "@/components/hero/MonumentalHero";
import { featuredWork } from "@/data/featuredWork";
import { SelectedWork } from "@/components/work/SelectedWork";
import { AboutPhilosophy } from "@/components/about/AboutPhilosophy";
import { ContactColophon } from "@/components/contact/ContactColophon";
import { MinimalEditorialNav } from "@/components/navigation/MinimalEditorialNav";
import { ChapterRail } from "@/components/ui/ChapterRail";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--fg)] flex flex-col transition-colors duration-300">
      <MinimalEditorialNav />
      <ChapterRail />
      <MonumentalHero />
      <SelectedWork items={featuredWork} />
      <AboutPhilosophy />
      <ContactColophon />
    </main>
  );
}
