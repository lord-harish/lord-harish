import { Route, Routes } from 'react-router-dom';
import { SmoothScrollProvider } from './context/SmoothScrollContext.jsx';
import Navbar from './components/Navbar/Navbar.jsx';
import Footer from './components/Footer/Footer.jsx';
import ParticleBackground from './components/ParticleBackground/ParticleBackground.jsx';
import ScrollProgress from './components/ScrollProgress/ScrollProgress.jsx';
import LaptopReveal from './components/LaptopReveal/LaptopReveal.jsx';
import AboutSection from './sections/AboutSection.jsx';
import SkillsSection from './sections/SkillsSection.jsx';
import ProjectsSection from './sections/ProjectsSection.jsx';
import ExperienceSection from './sections/ExperienceSection.jsx';
import EducationSection from './sections/EducationSection.jsx';
import AchievementsSection from './sections/AchievementsSection.jsx';
import TechStackSection from './sections/TechStackSection.jsx';
import ProjectDetails from './pages/ProjectDetails.jsx';

function HomePage() {
  return (
    <main>
      {/* Cinematic laptop reveal hero — white bg, transitions into dark portfolio */}
      <LaptopReveal />
      {/* Existing portfolio sections continue naturally after the reveal */}
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <EducationSection />
      <AchievementsSection />
      <TechStackSection />
    </main>
  );
}

export default function App() {
  return (
    <SmoothScrollProvider>
      <div className="min-h-screen overflow-x-clip bg-void text-white/90 antialiased">
        <ParticleBackground />
        <ScrollProgress />
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/projects/:slug" element={<ProjectDetails />} />
          <Route path="*" element={<HomePage />} />
        </Routes>
        <Footer />
      </div>
    </SmoothScrollProvider>
  );
}
