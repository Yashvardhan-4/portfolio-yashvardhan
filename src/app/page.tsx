import { MonumentalHero } from "@/components/hero/MonumentalHero";
import { featuredWork } from "@/data/featuredWork";
import { SelectedWork } from "@/components/work/SelectedWork";
import { AboutPhilosophy } from "@/components/about/AboutPhilosophy";
import { ContactColophon } from "@/components/contact/ContactColophon";
import { MinimalEditorialNav } from "@/components/navigation/MinimalEditorialNav";

export default function Home() {
  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--fg)] flex flex-col transition-colors duration-300">
      <div className="ambient-hero-light" aria-hidden="true">
        <div className="ambient-hero-orb ambient-hero-orb-a" />
        <div className="ambient-hero-orb ambient-hero-orb-b" />
      </div>
      <MinimalEditorialNav />
      <MonumentalHero />
      <SelectedWork items={featuredWork} />
      <AboutPhilosophy />
      <ContactColophon />
    </main>
  );
}
