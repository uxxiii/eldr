import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { DemoModal } from './components/DemoModal';
import { Footer } from './components/Footer';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { BlogPage } from './pages/BlogPage';
import { HomePage } from './pages/HomePage';
import { HowItWorksPage } from './pages/HowItWorksPage';
import { ProgrammesPage } from './pages/ProgrammesPage';
import { ResultsPage } from './pages/ResultsPage';
import { SchoolsPage } from './pages/SchoolsPage';

function getInitialNightMode(): boolean {
  const hour = new Date().getHours();
  return hour >= 18 || hour < 6;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

export function App() {
  const [loading, setLoading] = useState(true);
  const [isNight, setIsNight] = useState<boolean>(getInitialNightMode);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoInterest, setDemoInterest] = useState<string | undefined>(undefined);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIsNight(getInitialNightMode());
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const openDemo = (preselected?: string) => {
    setDemoInterest(preselected);
    setDemoOpen(true);
  };

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen bg-white text-[#05070D]">
        {loading && <LoadingScreen onDone={() => setLoading(false)} />}

        <Navbar isNight={isNight} onOpenDemo={() => openDemo()} />

        <main>
          <Routes>
            <Route
              path="/"
              element={<HomePage isNight={isNight} onOpenDemo={openDemo} />}
            />
            <Route path="/about" element={<AboutPage onOpenDemo={openDemo} />} />
            <Route
              path="/programmes"
              element={<ProgrammesPage onOpenDemo={openDemo} />}
            />
            <Route path="/results" element={<ResultsPage />} />
            <Route path="/how-it-works" element={<HowItWorksPage />} />
            <Route path="/schools" element={<SchoolsPage onOpenDemo={openDemo} />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <Footer onOpenDemo={() => openDemo()} />

        <DemoModal
          open={demoOpen}
          initialInterest={demoInterest}
          onClose={() => setDemoOpen(false)}
        />
      </div>
    </BrowserRouter>
  );
}

export default App;
