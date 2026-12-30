import { lazy, Suspense, useEffect } from 'react';
import { useApp } from './AppContext.jsx';
import { useRoute, go } from './lib/router.js';
import { track } from './lib/analytics.js';
import { Icon } from './components/ui.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import Welcome from './pages/Welcome.jsx';
import PetEditor from './pages/PetEditor.jsx';
import Pets from './pages/Pets.jsx';
import Home from './pages/Home.jsx';
import Product from './pages/Product.jsx';
import NewProduct from './pages/NewProduct.jsx';
import Feedback from './pages/Feedback.jsx';
import Info from './pages/Info.jsx';

const Scan = lazy(() => import('./pages/Scan.jsx'));

const NavItem = ({ icon, label, active, onClick }) => (
  <button type="button" onClick={onClick} aria-current={active ? 'page' : undefined}
    className={`flex flex-col items-center justify-center gap-0.5 min-w-20 min-h-12 rounded-2xl text-xs font-bold ${active ? 'text-emerald-800' : 'text-slate-600'}`}>
    <Icon name={icon} />{label}
  </button>
);

export default function App() {
  const { pet } = useApp();
  const route = useRoute();
  const open = ['info', 'pet', 'feedback'].includes(route.page);
  const page = pet || open ? route.page : 'welcome';

  useEffect(() => { track('app_open', { has_pet: !!pet }); }, []); // solo all'avvio
  useEffect(() => { window.scrollTo(0, 0); }, [route.key]);

  const screens = {
    welcome: <Welcome />,
    home: <Home />,
    pet: route.id ? <PetEditor key={route.id} id={route.id} /> : <Pets />,
    p: <Product key={route.id} id={route.id} zoom={route.sub === 'foto'} />,
    scan: <Scan />,
    nuovo: <NewProduct key={route.key} ean={route.query.get('ean') || ''} from={route.query.get('da')} />,
    feedback: <Feedback key={route.key} productId={route.query.get('prodotto')} kind={route.query.get('tipo')} />,
    info: <Info />,
  };
  const showNav = !!pet && ['home', 'p', 'info'].includes(page) || (page === 'pet' && !route.id && !!pet);

  return (
    <div className="min-h-dvh flex flex-col items-center">
      <header className="w-full max-w-md px-5 pt-4 pb-2 flex items-center justify-between">
        <button type="button" onClick={() => go('')} className="flex items-center gap-2 min-h-11 font-extrabold text-lg tracking-tight">
          <span className="w-3 h-3 rounded-full bg-emerald-600" />PetScore
          <span className="text-xs font-bold text-slate-600 bg-slate-200 rounded-full px-2 py-0.5">versione di prova</span>
        </button>
        <button type="button" onClick={() => go('info')} aria-label="Come funziona e privacy" className="w-11 h-11 rounded-full bg-white border border-black/5 flex items-center justify-center text-slate-700"><Icon name="info" /></button>
      </header>
      <main className={`w-full max-w-md px-5 pt-2 flex-1 ${showNav ? 'pb-32' : 'pb-10'}`}>
        <ErrorBoundary key={route.key}>
          <Suspense fallback={<p className="hint text-center py-16">Un attimo…</p>}>{screens[page] || <Home />}</Suspense>
        </ErrorBoundary>
      </main>
      {showNav && (
        <nav aria-label="Navigazione principale" className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 pt-2 pb-safe">
          <div className="max-w-md mx-auto px-5 flex items-center justify-between">
            <NavItem icon="home" label="Catalogo" active={page === 'home'} onClick={() => go('')} />
            <button type="button" onClick={() => go('scan')} className="btn-primary px-6 shadow-lg shadow-emerald-900/20"><Icon name="scan" />Scansiona</button>
            <NavItem icon="paw" label="I tuoi pet" active={page === 'pet'} onClick={() => go('pet')} />
          </div>
        </nav>
      )}
    </div>
  );
}
