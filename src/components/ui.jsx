import { useState } from 'react';
import { back } from '../lib/router.js';

const PATHS = {
  back: <path d="M15 5l-7 7 7 7" />,
  scan: <><path d="M4 8V5a1 1 0 011-1h3M16 4h3a1 1 0 011 1v3M20 16v3a1 1 0 01-1 1h-3M8 20H5a1 1 0 01-1-1v-3" /><path d="M8 8v8M12 8v8M16 8v8" /></>,
  home: <path d="M4 11l8-7 8 7v8a1 1 0 01-1 1h-4v-6H9v6H5a1 1 0 01-1-1z" />,
  paw: <><circle cx="6" cy="11" r="1.8" /><circle cx="10" cy="6.5" r="1.8" /><circle cx="14.5" cy="6.5" r="1.8" /><circle cx="18.5" cy="11" r="1.8" /><path d="M12.2 11.5c2.6 0 5 3.300 5 5.600 0 1.700-1.300 2.400-2.700 2.400-1 0-1.500-.5-2.300-.5s-1.300.5-2.300.5c-1.400 0-2.700-.7-2.700-2.400 0-2.300 2.400-5.600 5-5.600z" /></>,
  search: <><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></>,
  ok: <><circle cx="12" cy="12" r="9" /><path d="M8 12.500l2.700 2.700L16 9.500" /></>,
  warn: <><path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17v.1" /></>,
  stop: <><circle cx="12" cy="12" r="9" /><path d="M8.500 8.500l7 7M15.500 8.500l-7 7" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.1" /></>,
  help: <><circle cx="12" cy="12" r="9" /><path d="M9.700 9.500a2.400 2.400 0 114 1.800c-1 .8-1.700 1.200-1.700 2.400M12 16.800v.1" /></>,
  chat: <path d="M5 5h14a1 1 0 011 1v9a1 1 0 01-1 1h-7l-4 4v-4H5a1 1 0 01-1-1V6a1 1 0 011-1z" />,
  out: <path d="M9 7h8v8M17 7L7 17" />,
};
export const Icon = ({ name, size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`} aria-hidden="true">{PATHS[name]}</svg>
);

export const TONES = {
  good: { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', solid: 'bg-emerald-700', icon: 'ok' },
  caution: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-900', solid: 'bg-amber-700', icon: 'warn' },
  avoid: { bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-800', solid: 'bg-rose-700', icon: 'stop' },
  unknown: { bg: 'bg-slate-100', border: 'border-slate-200', text: 'text-slate-800', solid: 'bg-slate-600', icon: 'help' },
};
export const ALERT_TONE = { danger: 'avoid', warning: 'caution', success: 'good', info: 'unknown' };

export const PageHeader = ({ title, fallback = '', children }) => (
  <div className="flex items-center gap-3 mb-4">
    <button type="button" onClick={() => back(fallback)} aria-label="Indietro" className="w-11 h-11 -ml-1 rounded-full bg-white border border-black/5 flex items-center justify-center text-slate-800 shrink-0"><Icon name="back" /></button>
    <h1 className="text-xl font-extrabold tracking-tight flex-1 min-w-0">{title}</h1>
    {children}
  </div>
);

export const Choice = ({ options, value, onChange, label, columns = options.length }) => (
  <div role="radiogroup" aria-label={label} className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
    {options.map(o => (
      <button key={String(o.value)} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
        className={`min-h-12 px-1 rounded-2xl text-sm font-bold border transition ${value === o.value ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200'}`}>
        {o.label}
      </button>
    ))}
  </div>
);

export const CheckRow = ({ checked, onChange, title, desc }) => (
  <label className={`flex items-center gap-3 p-4 rounded-2xl border cursor-pointer transition ${checked ? 'bg-emerald-50 border-emerald-300' : 'bg-slate-50 border-slate-200'}`}>
    <input type="checkbox" checked={checked} onChange={onChange} className="w-6 h-6 accent-emerald-700 shrink-0" />
    <span><span className="block text-base font-bold text-slate-900">{title}</span><span className="block text-sm text-slate-600 mt-0.5">{desc}</span></span>
  </label>
);

// Confezione generica disegnata da noi: niente foto che non siano del prodotto.
export function Packshot({ product, large = false }) {
  const [broken, setBroken] = useState(false);
  const url = large ? product.imageUrlHD || product.imageUrl : product.imageUrl;
  const box = large ? 'w-full h-52 p-4' : 'w-16 h-20 p-1.5 shrink-0';
  if (url && !broken) {
    return <div className={`${box} rounded-2xl bg-white border border-slate-100 flex items-center justify-center`}>
      <img src={url} alt={large ? `Confezione di ${product.name}` : ''} loading="lazy" onError={() => setBroken(true)} className="w-full h-full object-contain" /></div>;
  }
  const wet = product.format === 'wet';
  const color = product.species === 'cat' ? '#8B5CF6' : product.species === 'dog' ? '#F97316' : '#64748B';
  return (
    <div className={`${large ? 'w-24 h-24 mx-auto' : box} rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center`} aria-hidden="true">
      <svg viewBox="0 0 80 80" className="w-full h-full max-w-20">
        {wet ? <><rect x="14" y="26" width="52" height="32" rx="6" fill={color} opacity=".85" /><ellipse cx="40" cy="26" rx="26" ry="7" fill="#CBD5E1" /><rect x="22" y="37" width="36" height="13" rx="4" fill="#fff" /></>
          : <><path d="M20 16h40l4 50a5 5 0 01-5 5H21a5 5 0 01-5-5z" fill={color} opacity=".85" /><rect x="18" y="10" width="44" height="8" rx="3" fill="#334155" opacity=".35" /><rect x="25" y="30" width="30" height="24" rx="6" fill="#fff" /></>}
        <g fill={color} transform={wet ? 'translate(33 37.500) scale(.6)' : 'translate(30.500 32) scale(.8)'}><circle cx="5" cy="10" r="2.400" /><circle cx="9.500" cy="5" r="2.400" /><circle cx="15" cy="5" r="2.400" /><circle cx="19.500" cy="10" r="2.400" /><ellipse cx="12.200" cy="15.500" rx="5" ry="4.300" /></g>
      </svg>
    </div>
  );
}
