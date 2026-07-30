import { ThemeProvider } from './components/ThemeProvider';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { SyntaxSection } from './components/SyntaxSection';
import { FeaturesGrid } from './components/FeaturesGrid';
import { SpecsSection } from './components/SpecsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { CTASection } from './components/CTASection';
import { Footer } from './components/Footer';

function App() {
  return (
    <ThemeProvider>
      <div className="relative min-h-screen">
        <Navbar />
        <main className="relative">
          <Hero />
          <SyntaxSection />
          <FeaturesGrid />
          <SpecsSection />
          <HowItWorksSection />
          <CTASection />
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}

export default App;
