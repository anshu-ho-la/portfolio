import ThreeScene from '@/components/ThreeScene';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import MotionSystem from '@/components/MotionSystem';
import SelectedWorks from '@/components/SelectedWorks';
import ProjectNotes from '@/components/ProjectNotes';
import ContactTerminal from '@/components/ContactTerminal';
import TelemetryHUD from '@/components/TelemetryHUD';

export default function Home() {
  return (
    <>
      <MotionSystem />
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      {/* Scroll-controlled 6-stage 3D project journey */}
      <ThreeScene />

      {/* Persistent Telemetry, Waypoints & Scroll Progress HUD */}
      <TelemetryHUD />

      {/* Header */}
      <Header />

      {/* Main Content Viewport */}
      <main id="main-content" tabIndex={-1} className="relative z-10 w-full pt-[4.5rem]">
        <div className="flex flex-col w-full">
          <Hero />
          <SelectedWorks />
          <ProjectNotes />
          <ContactTerminal />
        </div>
      </main>
    </>
  );
}
