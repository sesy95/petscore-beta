import { go, productPath } from '../lib/router.js';
import { VERDICTS } from '../lib/engine.js';
import { Packshot, TONES } from './ui.jsx';

export function ProductRow({ product, evaluation }) {
  const v = VERDICTS[evaluation.verdict];
  const tone = TONES[v.tone];
  const top = evaluation.alerts[0];
  return (
    <button type="button" onClick={() => go(productPath(product.id))} className="card w-full p-3 flex items-center gap-3 text-left hover:border-slate-300">
      <Packshot product={product} />
      <span className="flex-1 min-w-0">
        <span className="block text-sm text-slate-600 truncate">{product.brand}</span>
        <span className="block text-base font-bold leading-snug line-clamp-2">{product.name}</span>
        {top && <span className={`block text-sm mt-1 ${tone.text}`}>{top.title}</span>}
      </span>
      <span className={`shrink-0 w-20 rounded-2xl py-2 text-center ${tone.bg} ${tone.text}`}>
        <span className="block text-xl font-extrabold leading-none">{evaluation.score ?? '?'}</span>
        <span className="block text-xs font-bold mt-1 leading-tight">{v.label}</span>
      </span>
    </button>
  );
}
