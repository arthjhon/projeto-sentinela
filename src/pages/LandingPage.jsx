import React from 'react';
import Hero from '../components/Hero';
import About from '../components/About';
import HowItWorks from '../components/HowItWorks';
import WaterQuality from '../components/WaterQuality';
import MarineLife from '../components/MarineLife';
import HomeCta from '../components/HomeCta';
import '../App.css';

// Ordem das seções do Figma (dez/2026).
const LandingPage = () => {
  return (
    <div className="landing-sections" style={{ display: 'flex', flexDirection: 'column' }}>
      <Hero />
      <About />
      <HowItWorks />
      <WaterQuality />
      <MarineLife />
      <HomeCta />
    </div>
  );
};

export default LandingPage;
