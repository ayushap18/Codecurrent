import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { Background } from "./components/Background";
import { RepoCity3D } from "./components/RepoCity3D";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { HowItWorks } from "./components/HowItWorks";
import { Features } from "./components/Features";
import { DiffTheater } from "./components/DiffTheater";
import { ReportReel } from "./components/ReportReel";
import { UseCases } from "./components/UseCases";
import { CTA } from "./components/CTA";
import { Footer } from "./components/Footer";
import { CustomCursor } from "./components/CustomCursor";
import { AmbientAudio } from "./components/AmbientAudio";
import { SectionMark } from "./components/SectionMark";

export default function Frontpage() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });
  const cityOpacity = useTransform(scrollYProgress, [0, 0.3, 0.55, 0.62, 1], [0.75, 0.6, 0.22, 0, 0]);

  return (
    <div className="min-h-screen text-white relative" style={{ backgroundColor: "#08020a", overflowX: "clip" }}>
      <Background />
      {/* Scroll-driven living architecture city — persistent fixed layer */}
      <motion.div
        style={{ opacity: cityOpacity }}
        className="fixed inset-0 z-[1] pointer-events-none"
      >
        <RepoCity3D scrollDriven interactive={false} />
      </motion.div>
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-400 via-red-500 to-orange-400 origin-left z-[60] shadow-[0_0_12px_rgba(239,68,68,0.9)]"
      />
      <Nav />
      <main className="relative z-[2]">
        <Hero />
        <SectionMark number="02" label="HOW IT WORKS"><HowItWorks /></SectionMark>
        <SectionMark number="03" label="FEATURES" numberPosition="right"><Features /></SectionMark>
        <SectionMark number="04" label="LIVE THEATER"><DiffTheater /></SectionMark>
        <SectionMark number="05" label="THE REEL" numberPosition="right"><ReportReel /></SectionMark>
        <SectionMark number="06" label="USE CASES"><UseCases /></SectionMark>
        <SectionMark number="07" label="GET STARTED" numberPosition="right"><CTA /></SectionMark>
      </main>
      <Footer />
      <CustomCursor />
      <AmbientAudio />
    </div>
  );
}
