"use client"
import dynamic from "next/dynamic";
import AboutSection from "./components/AboutSection";
import HeroSection from "./components/HeroSection";
import { useWindowSize, WindowSizeContext } from "./hooks/hook";
import EmailSection from "./components/EmailSection";

const LazyHead = dynamic(() => import("./components/HeadSection").then(mod => mod.default))

export default function Home() {
  const windowSize = useWindowSize()
  return (
    <WindowSizeContext.Provider value={windowSize}>
      <main className="flex min-h-screen flex-col bg-[#121212]">
        <LazyHead />
        <div className="container mx-auto px-12">
          <HeroSection />
          <AboutSection />
          <EmailSection />
        </div>
      </main>
    </WindowSizeContext.Provider>
  );
}
