import React, { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { CartProvider } from './context/CartContext';
import { EditionId } from './data/storeProducts';
import { ChawanNav, PageView } from './components/ChawanNav';
import { ChawanLanding } from './components/ChawanLanding';
import { StorePage } from './components/StorePage';
import { OrderSlip } from './components/OrderSlip';
import { KodamaLoader } from './components/KodamaLoader';

export const App: React.FC = () => {
  const [view, setView] = useState<PageView>(() =>
    window.location.hash === '#store' ? 'store' : 'landing'
  );
  const [selectedEditionId, setSelectedEditionId] = useState<EditionId>('parcel');
  const [loadProgress, setLoadProgress] = useState(0);
  const [sceneReady, setSceneReady] = useState(false);
  const [showLoader, setShowLoader] = useState(() => window.location.hash !== '#store');
  const landingScrollRef = useRef(0);

  useEffect(() => {
    const onHash = () => {
      if (window.location.hash === '#store') {
        setView('store');
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const handleNavigate = (targetView: PageView, sectionId?: string) => {
    if (targetView === 'store') {
      if (view === 'landing') {
        landingScrollRef.current = window.scrollY;
      }
      setView('store');
      window.location.hash = 'store';
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      });
      return;
    }

    // Returning to landing page
    const wasStore = view === 'store';
    setView('landing');
    if (window.location.hash === '#store') {
      window.history.replaceState(null, '', sectionId ? `#${sectionId}` : '#hero');
    }

    if (sectionId) {
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, wasStore ? 60 : 0);
    } else if (wasStore) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: landingScrollRef.current, behavior: 'instant' as ScrollBehavior });
      });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <ChawanNav view={view} onNavigate={handleNavigate} />
        <main>
          {view === 'landing' ? (
            <ChawanLanding
              selectedEditionId={selectedEditionId}
              onSelectEdition={setSelectedEditionId}
              onOpenStore={() => handleNavigate('store')}
              onLoadProgress={setLoadProgress}
              onSceneReady={() => setSceneReady(true)}
            />
          ) : (
            <StorePage />
          )}
        </main>
        <OrderSlip />
        <KodamaLoader
          visible={showLoader && view === 'landing'}
          progress={loadProgress}
          ready={sceneReady}
          onComplete={() => setShowLoader(false)}
        />
      </CartProvider>
    </MotionConfig>
  );
};

export default App;
