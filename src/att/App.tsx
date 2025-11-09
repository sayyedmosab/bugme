import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { Language } from './types';
import WelcomeEntry from './pages/WelcomeEntry';
import { TwinLifePage } from './pages/TwinXperiencePage';
import { Toaster } from './components/ui/sonner';

function ScrollToTop() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  return null;
}

function AppContent() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('josoor_language');
      return (saved as Language) || 'en';
    } catch {
      return 'en';
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('josoor_authenticated');
      return saved === 'true';
    } catch {
      return false;
    }
  });

  function shouldHoldNavigation() {
    try {
      return localStorage.getItem('josoor_hold_navigation') === '1';
    } catch {
      return false;
    }
  }
  const lastAutoNavRef = React.useRef<number>(0 as number);

  function performAutoNavigate(path: string, opts?: { replace?: boolean }) {
    const now = Date.now();
    if (lastAutoNavRef.current && now - lastAutoNavRef.current < 1500) {
      try { console.debug('[App] debounced auto-nav to', path); } catch {}
      return;
    }
    lastAutoNavRef.current = now;
    if (opts && opts.replace) navigate(path, { replace: true });
    else navigate(path);
  }

  useEffect(() => {
    try {
      localStorage.setItem('josoor_language', language);
    } catch {
      // localStorage not available
    }
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      // Debug: log incoming postMessage events to help trace navigation loops
      try { console.debug('[App] postMessage received:', event && event.data); } catch {}
      if (
        event.data &&
        event.data.type === 'navigate' &&
        (event.data.route === 'twinlife' || event.data.route === '/experience')
      ) {
        if (shouldHoldNavigation()) {
          try { console.debug('[App] HOLD_NAV enabled — skipping navigate(/experience)'); } catch {}
        } else {
          try { console.debug('[App] navigating -> /experience due to postMessage', event.data); } catch {}
          performAutoNavigate('/experience');
        }
      }
    }
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [navigate]);

  useEffect(() => {
    const handleHashRedirect = () => {
      if (window.location.hash && window.location.hash.startsWith('#/')) {
        try {
          localStorage.setItem('josoor_seen_rubiks', 'true');
        } catch {}
        try { console.debug('[App] hash redirect detected, navigating -> /experience/login', window.location.hash); } catch {}
        if (shouldHoldNavigation()) {
          try { console.debug('[App] HOLD_NAV enabled — skipping navigate(/experience/login)'); } catch {}
        } else {
          performAutoNavigate('/experience/login', { replace: true });
        }
      }
    };

    handleHashRedirect();
    window.addEventListener('hashchange', handleHashRedirect);
    return () => window.removeEventListener('hashchange', handleHashRedirect);
  }, [navigate]);

  const handleLogin = () => {
    setIsAuthenticated(true);
    try {
      localStorage.setItem('josoor_authenticated', 'true');
    } catch {
      // localStorage not available
    }
  };

  const handleSkip = () => {
    setIsAuthenticated(true);
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<WelcomeEntry />} />

        <Route
          path="/experience"
          element={
            <TwinLifePage
              language={language}
              onLanguageChange={setLanguage}
              isAuthenticated={isAuthenticated}
            />
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
