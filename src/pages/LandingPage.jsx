import React from 'react';
import Hero from '../components/Hero';
import About from '../components/About';
import WaterQuality from '../components/WaterQuality';
import MarineLife from '../components/MarineLife';
import HowItWorks from '../components/HowItWorks';
import HomeCta from '../components/HomeCta';
import { useReveal } from '../hooks/useReveal';
import '../App.css';

const LandingPage = () => {
  const revealRef = useReveal();

  return (
    <div ref={revealRef} className="landing-sections" style={{ display: 'flex', flexDirection: 'column', gap: '4rem' }}>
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
