import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../AppContext.jsx';
import { go, productPath, useRoute } from '../lib/router.js';
import { normalizeEan } from '../lib/product.js';
import { track } from '../lib/analytics.js';
import { PageHeader } from '../components/ui.jsx';

export default function Scan() {
  const { findByEan } = useApp();
  const route = useRoute();
  const [code, setCode] = useState(route.query.get('ean') || '');
  const [camera, setCamera] = useState('off'); // off | starting | on | denied
  const [state, setState] = useState({ status: 'idle' }); // idle | loading | invalid | missing | offline
  const scanner = useRef(null);
  const busy = useRef(false);
  const alive = useRef(true);

  const stop = useCallback(async () => {
    const s = scanner.current;
    scanner.current = null;
    if (!s) return;
    try { if (s.isScanning) await s.stop(); s.clear(); } catch { /* già spenta */ }
    if (alive.current) setCamera('off');
  }, []);

  const lookup = useCallback(async (raw, method) => {
    const ean = normalizeEan(raw);
    if (!ean) { setState({ status: 'invalid' }); return; }
    if (busy.current) return;
    busy.current = true;
    setCode(ean);
    setState({ status: 'loading' });
    await stop();
    try {
      const product = await findByEan(ean);
      if (!alive.current) return;
      track(product ? 'product_found' : 'product_not_found', { ean, method });
      if (product) go(productPath(product.id), { replace: true });
      else setState({ status: 'missing', ean });
    } catch {
      if (alive.current) setState({ status: 'offline' });
      track('lookup_error', { method });
    } finally {
      busy.current = false;
    }
  }, [findByEan, stop]);

  useEffect(() => {
    alive.current = true;
    const initial = route.query.get('ean');
    if (initial) lookup(initial, 'typed');
    return () => { alive.current = false; stop(); };
  }, []); // eslint-disable-line

  const start = async () => {
    if (camera === 'starting') return;
    setState({ status: 'idle' });
    setCamera('starting');
    track('scan_start');
    let instance;
    try {
      const { Html5Qrcode, Html5QrcodeSupportedFormats: F } = await import('html5-qrcode');
      if (!alive.current) return;
      instance = new Html5Qrcode('reader', { formatsToSupport: [F.EAN_13, F.EAN_8, F.UPC_A], verbose: false, useBarCodeDetectorIfSupported: true });
      scanner.current = instance;
      await instance.start({ facingMode: 'environment' }, { fps: 10, qrbox: (w, h) => ({ width: Math.round(w * 0.85), height: Math.round(Math.min(h * 0.5, 160)) }) },
        text => { if (normalizeEan(text)) lookup(text, 'camera'); }, () => {});
      if (!alive.current || scanner.current !== instance) { await instance.stop().catch(() => {}); return; }
      setCamera('on');
    } catch {
      scanner.current = null;
      track('scan_error');
      if (alive.current) setCamera('denied');
    }
  };

  return (
    <div>
      <PageHeader title="Scansiona un alimento" />
      <div className="card p-5 space-y-4">
        <div className={camera === 'starting' || camera === 'on' ? '' : 'hidden'}>
          <div id="reader" className="w-full min-h-56 rounded-2xl overflow-hidden bg-slate-900" />
          <p className="hint text-center mt-3">{camera === 'on' ? 'Tieni il codice a barre dentro il riquadro, a circa 15 cm.' : 'Apro la fotocamera…'}</p>
          <button type="button" className="btn-soft w-full mt-3" onClick={stop}>Spegni la fotocamera</button>
        </div>
        {(camera === 'off' || camera === 'denied') && <button type="button" className="btn-primary w-full" onClick={start} disabled={state.status === 'loading'}>Apri la fotocamera</button>}
        {camera === 'denied' && <p role="alert" className="text-sm text-amber-900 bg-amber-50 rounded-2xl p-3 leading-relaxed">Non riesco ad aprire la fotocamera. Controlla il permesso nelle impostazioni del browser, oppure scrivi il codice qui sotto.</p>}
        <form onSubmit={e => { e.preventDefault(); lookup(code, 'typed'); }}>
          <label className="label" htmlFor="ean">Oppure scrivi il codice a barre</label>
          <div className="flex gap-2">
            <input id="ean" className="field flex-1 min-w-0" inputMode="numeric" autoComplete="off" value={code} onChange={e => { setCode(e.target.value); if (state.status !== 'loading') setState({ status: 'idle' }); }} placeholder="Di solito 13 cifre" />
            <button type="submit" className="btn-dark" disabled={state.status === 'loading'}>{state.status === 'loading' ? 'Cerco…' : 'Cerca'}</button>
          </div>
        </form>
        {state.status === 'invalid' && <p role="alert" className="text-sm font-bold text-rose-800 bg-rose-50 rounded-2xl p-3">Il codice non torna: controlla di aver copiato tutte le cifre.</p>}
        {state.status === 'offline' && <p role="alert" className="text-sm font-bold text-amber-900 bg-amber-50 rounded-2xl p-3">L’archivio online non risponde. Controlla la connessione e riprova.</p>}
      </div>
      {state.status === 'missing' ? (
        <div className="card p-5 mt-4" role="alert"><h2 className="h2">Non lo conosciamo ancora</h2><p className="hint mt-1 mb-4">Con la confezione in mano puoi aggiungerlo in due minuti e avere subito il voto.</p><button type="button" className="btn-dark w-full" onClick={() => go(`nuovo?ean=${state.ean}`)}>Aggiungi questo prodotto</button></div>
      ) : <button type="button" className="w-full min-h-12 mt-3 font-bold text-emerald-800" onClick={() => go('nuovo')}>Aggiungi un prodotto a mano</button>}
    </div>
  );
}
