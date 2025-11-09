import React, { useEffect, useState, useRef } from 'react';
import { TwinLifePage as TwinXperiencePage } from './TwinXperiencePage';
import { SimpleToggle as Toggle } from '../components/ui/simple-toggle';

export default function WelcomeEntry() {
  const [showExperience, setShowExperience] = useState(false);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');

  useEffect(() => {
    const seen = localStorage.getItem('josoor_seen_cube') === 'true';
    if (seen) {
      setShowExperience(true);
    } else {
      const timer = setTimeout(() => {
        localStorage.setItem('josoor_seen_cube', 'true');
        setShowExperience(true)
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, []);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const handleIframeLoad = () => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc) return;
    const style = doc.createElement('style');
    style.textContent = `
      html, body { background: #1A2435 !important; }
      .phase-overlay .phase-text-block h2,
      .finale-columns h2 { color: #D4AF37 !important; }
      .finale-left-column, .finale-right-column { border-color: rgba(212,175,55,0.3) !important; }
      .finale-columns li { border-bottom-color: rgba(212,175,55,0.2) !important; }
      .finale-enter-btn {
        background: linear-gradient(135deg, #D4AF37 0%, #B8960F 100%) !important;
        box-shadow: 0 4px 16px rgba(212,175,55,0.3) !important;
      }
      .finale-enter-btn:hover {
        background: linear-gradient(135deg, #B8960F 0%, #D4AF37 100%) !important;
        box-shadow: 0 6px 24px rgba(212,175,55,0.4) !important;
      }
      #stage { filter: sepia(0.75) hue-rotate(330deg) saturate(1.35) brightness(1.0) contrast(1.05); }
    `;
    doc.head.appendChild(style);
  };

  const handleLanguageChange = (lang: 'en' | 'ar') => {
    setLanguage(lang);
    try {
      localStorage.setItem('josoor_language', lang);
    } catch {}
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

    if (iframeRef.current) {
      iframeRef.current.src = lang === 'ar' ? '/cube/index-ar.html' : '/cube/index.html';
    }
  };

  if (showExperience) {
    return <TwinXperiencePage isAuthenticated={false} language={language} onLanguageChange={handleLanguageChange} />;
  }

  return (
    <div style={{ height: '100vh', margin: 0, padding: 0, position: 'relative' }}>
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 10 }}>
        <div className="flex items-center gap-2">
          <span className={`text-sm transition-opacity ${language === 'en' ? 'opacity-100 font-semibold text-white' : 'opacity-50 text-gray-300'}`}>
            EN
          </span>
          <Toggle
            pressed={language === 'ar'}
            onPressedChange={(isAr: boolean) => {
              handleLanguageChange(isAr ? 'ar' : 'en');
            }}
            aria-label="Toggle language"
            className="language-toggle"
          />
          <span className={`text-sm transition-opacity ${language === 'ar' ? 'opacity-100 font-semibold text-white' : 'opacity-50 text-gray-300'}`}>
            ع
          </span>
        </div>
      </div>
      <iframe
        ref={iframeRef}
        onLoad={handleIframeLoad}
        src={language === 'ar' ? '/cube/index-ar.html' : '/cube/index.html'}
        title="Rubik's Cube Animation"
        className="rubiks-iframe interactive"
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
      />
    </div>
  );
}
