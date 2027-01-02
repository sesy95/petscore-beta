import { PASTEL_THEMES, COATS, styleOf } from '../data/looks.js';

const INK = '#0F172A';
const PINK = '#FDA4AF';
const mirror = node => <><g>{node}</g><g transform="matrix(-1 0 0 1 100 0)">{node}</g></>;

const ears = node => mirror(<g className="pet-ear">{node}</g>);
const Eyes = ({ children }) => <g className="pet-eyes">{children}</g>;

const DogEyes = ({ y = 51, dx = 10.5, blue }) => <Eyes>{mirror(<><circle cx={50 - dx} cy={y} r="4" fill="#fff" /><circle cx={50 - dx} cy={y} r="2.6" fill={blue ? '#0284C7' : INK} /><circle cx={49 - dx} cy={y - 1} r=".8" fill="#fff" /></>)}</Eyes>;
const CatEyes = ({ y = 53, color = '#84CC16' }) => <Eyes>{mirror(<><ellipse cx="39.500" cy={y} rx="4.800" ry="5" fill={color} /><ellipse cx="39.500" cy={y} rx="1.700" ry="4" fill={INK} /></>)}</Eyes>;
const Nose = ({ y = 61 }) => <><ellipse cx="50" cy={y} rx="5" ry="3.600" fill={INK} /><path d={`M50 ${y + 3}v3.500M50 ${y + 6.500}q-3.500 3-6.500 .5M50 ${y + 6.500}q3.500 3 6.500 .5`} stroke={INK} strokeWidth="1.400" fill="none" strokeLinecap="round" /></>;
const CatNose = ({ y = 61 }) => <><path d={`M47 ${y}h6l-3 3.600z`} fill="#F43F5E" /><path d={`M50 ${y + 3.600}v2M50 ${y + 5.600}q-3 2.500-5.500 .3M50 ${y + 5.600}q3 2.500 5.500 .3`} stroke={INK} strokeWidth="1.200" fill="none" strokeLinecap="round" />{mirror(<path d={`M34 ${y + 1}l-13-2M34 ${y + 4}l-12 2.500`} stroke="#64748B" strokeWidth="1" strokeLinecap="round" />)}</>;

const pointy = (c, inner = PINK) => ears(<><path d="M23 46L19 15q11 3 23 17z" fill={c.dark} stroke={c.line} strokeWidth="1.200" /><path d="M25.500 38L23 21q7 3 12 10z" fill={inner} /></>);
const floppy = (c, d = 'M30 34Q12 32 13 56q1 14 9 14 8-2 10-22z') => ears(<path d={d} fill={c.dark} stroke={c.line} strokeWidth="1.200" />);
const catEars = c => ears(<><path d="M23 47L20 17q13 4 24 15z" fill={c.main} stroke={c.line} strokeWidth="1.500" /><path d="M26 38L24.500 23q7 3 12 8z" fill={PINK} /></>);
const Head = ({ c, rx = 26, ry = 24, cy = 55 }) => <ellipse cx="50" cy={cy} rx={rx} ry={ry} fill={c.main} stroke={c.line} strokeWidth="1.500" />;
const Muzzle = ({ c, rx = 14, ry = 10.500, cy = 65 }) => <ellipse cx="50" cy={cy} rx={rx} ry={ry} fill={c.light} />;
const Tuft = ({ c, n, r, cy = 55, size }) => <>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return <circle key={i} cx={50 + Math.cos(a) * r} cy={cy + Math.sin(a) * r * 0.9} r={size} fill={c.main} stroke={c.line} strokeWidth="1.500" />; })}<ellipse cx="50" cy={cy} rx={r + 1} ry={r * 0.9 + 1} fill={c.main} /></>;

const DRAW = {
  mixed: c => <><g className="pet-ear"><path d="M24 46L20 15q12 4 22 17z" fill={c.dark} stroke={c.line} /></g><g className="pet-ear pet-ear-r"><path d="M70 34Q90 30 88 52q-2 10-9 9-7-4-11-16z" fill={c.dark} stroke={c.line} /></g><Head c={c} /><ellipse cx="61" cy="49" rx="10" ry="11" fill={c.light} /><Muzzle c={c} /><DogEyes /><Nose /></>,
  retriever: c => <>{floppy(c)}<Head c={c} /><Muzzle c={c} /><DogEyes /><Nose /></>,
  shepherd: c => <>{pointy(c)}<Head c={c} /><path d="M50 32L33 50q3 22 17 26 14-4 17-26z" fill={c.dark} />{mirror(<circle cx="40" cy="43.500" r="2.800" fill={c.light} />)}<DogEyes /><Nose y={64} /></>,
  pinscher: c => <>{ears(<><path d="M25 46L14 10q17 6 27 22z" fill={c.main} stroke={c.line} /><path d="M26 37L19 17q9 5 15 14z" fill={PINK} /></>)}<Head c={c} rx={24} />{mirror(<circle cx="40" cy="43" r="3.200" fill={c.light} />)}<Muzzle c={c} /><DogEyes /><Nose /></>,
  chihuahua: c => <>{ears(<><path d="M27 50Q6 38 9 14q20 2 33 22z" fill={c.main} stroke={c.line} strokeWidth="1.500" /><path d="M27 43Q14 34 14.500 20q13 3 21 16z" fill={PINK} /></>)}<Head c={c} rx={23} ry={22} cy={56} /><Muzzle c={c} rx={9} ry={7.500} cy={67} /><Eyes>{mirror(<><circle cx="39" cy="54" r="5.500" fill="#fff" /><circle cx="39" cy="54" r="4" fill={INK} /><circle cx="37.800" cy="52.500" r="1.200" fill="#fff" /></>)}</Eyes><Nose y={64} /></>,
  terrier: c => <><Head c={c} rx={24} />{ears(<path d="M25 39L27 22q12 0 15 9-4 10-13 15z" fill="#A16207" stroke={c.line} />)}<path d="M52 42q14-7 21 6 1 12-9 13-10-2-12-19z" fill="#A16207" /><Muzzle c={c} /><DogEyes /><Nose /></>,
  beagle: c => <><Head c={c} /><path d="M50 31q-7 12-7 24-9 4-7 13 4 11 14 11t14-11q2-9-7-13 0-12-7-24z" fill="#fff" />{floppy(c, 'M31 33Q11 33 13 62q2 15 10 14 7-6 9-27z')}<DogEyes /><Nose /></>,
  dachshund: c => <><Head c={c} rx={23} ry={23} /><Muzzle c={c} rx={11} ry={12} cy={66} />{floppy(c, 'M32 33Q12 32 11 64q2 17 11 15 8-7 10-31z')}<DogEyes y={49} /><Nose y={62} /></>,
  poodle: c => <>{ears([44, 55, 66].map(y => <circle key={y} cx="22" cy={y} r="8.500" fill={c.dark} stroke={c.line} />))}<Head c={c} rx={23} ry={22} cy={57} />{[[35, 33, 9], [65, 33, 9], [42, 25, 9], [58, 25, 9], [50, 21, 9]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={c.main} stroke={c.line} strokeWidth="1.500" />)}<ellipse cx="50" cy="32" rx="16" ry="9" fill={c.main} /><Muzzle c={c} rx={11} ry={9} /><DogEyes y={52} /><Nose /></>,
  maltese: c => <><path d="M50 27Q20 24 15 62q-1 14 4 22 31 6 62 0 5-8 4-22-5-38-35-35z" fill={c.main} stroke={c.line} strokeWidth="1.500" />{mirror(<path d="M33 37q-9 18-9 44M28 42q-8 14-8 34" stroke={c.dark} strokeWidth="1.600" fill="none" strokeLinecap="round" />)}<ellipse cx="50" cy="66" rx="15" ry="12" fill={c.light} /><DogEyes y={53} /><Nose y={62} /><path d="M50 27l-10-7v13zM50 27l10-7v13z" fill="#F43F5E" /><circle cx="50" cy="27" r="3" fill="#BE123C" /></>,
  cocker: c => <><Head c={c} rx={24} /><Muzzle c={c} />{floppy(c, 'M32 32Q14 32 11 52q-4 10 0 15-1 9 6 9 4 6 9 1 7-10 7-30z')}<path d="M37 33q3-9 13-9t13 9q-13 7-26 0z" fill={c.dark} /><DogEyes /><Nose /></>,
  spitz: c => <>{ears(<><path d="M28 36L27 14q11 4 17 14z" fill={c.dark} stroke={c.line} /><path d="M30.500 29L30 19.500q5 2.500 8 7z" fill={PINK} /></>)}<Tuft c={c} n={14} r={26} cy={56} size={7} /><Muzzle c={c} rx={15} ry={12} cy={64} /><DogEyes y={53} /><Nose y={61} /></>,
  husky: c => <>{pointy(c, '#fff')}<Head c={c} /><path d="M50 40q-5-8-12-6-9 4-9 14 1 24 21 30 20-6 21-30 0-10-9-14-7-2-12 6z" fill="#fff" /><path d="M50 32l-4 14 4 8 4-8z" fill={c.main} /><DogEyes blue /><Nose /></>,
  bulldog: c => <>{ears(<path d="M25 42L21 21q12 0 18 9z" fill={c.dark} stroke={c.line} />)}<rect x="22" y="30" width="56" height="48" rx="23" fill={c.main} stroke={c.line} strokeWidth="1.500" /><path d="M43 41q7-4 14 0" stroke={c.dark} strokeWidth="1.800" fill="none" strokeLinecap="round" />{mirror(<ellipse cx="42" cy="66" rx="10" ry="9" fill={c.dark} opacity=".8" />)}<DogEyes y={50} dx={14} /><Nose y={59} /></>,
  dalmatian: c => <>{floppy({ ...c, dark: c.main === '#FFFFFF' ? '#1E293B' : c.dark })}<Head c={c} /><Muzzle c={c} />{[[36, 38, 3.5], [60, 36, 4], [70, 50, 3], [50, 41, 2.3], [31, 59, 3], [67, 65, 2.5], [41, 70, 1.7], [59, 71, 1.5]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={c.main === '#334155' ? '#E2E8F0' : '#1E293B'} />)}<DogEyes /><Nose /></>,
  schnauzer: c => <><Head c={c} rx={23} ry={22} cy={51} />{ears(<path d="M26 40L25 21q12 1 16 9-5 9-12 14z" fill={c.dark} stroke={c.line} />)}<path d="M30 60q20-9 40 0 3 20-8 24l-5-3-7 5-7-5-5 3q-11-4-8-24z" fill={c.light} stroke={c.line} /><DogEyes y={51} />{mirror(<path d="M33 46q5-7 14-2l-4 3z" fill={c.light} stroke={c.line} />)}<Nose y={61} /></>,

  cat_tabby: c => <>{catEars(c)}<Head c={c} /><path d="M50 32v10M43 33.500l2 8M57 33.500l-2 8M25 53l8 2M25 60l7 0M75 53l-8 2M75 60l-7 0" stroke={c.dark} strokeWidth="3" strokeLinecap="round" /><Muzzle c={c} rx={11} ry={8} /><CatEyes /><CatNose /></>,
  cat_plain: c => <>{catEars(c)}<Head c={c} /><CatEyes color="#FACC15" /><CatNose /></>,
  cat_tuxedo: c => <>{catEars(c)}<Head c={c} /><path d="M50 40q-4 12-13 18-4 9 3 15 10 8 20 0 7-6 3-15-9-6-13-18z" fill="#fff" /><CatEyes /><CatNose /></>,
  cat_calico: c => <><g className="pet-ear"><path d="M23 47L20 17q13 4 24 15z" fill="#E58A3C" /></g><g className="pet-ear pet-ear-r"><path d="M77 47L80 17q-13 4-24 15z" fill="#1E293B" /></g><Head c={c} /><path d="M25 50q2-17 21-19 2 14-7 22-8 4-14-3z" fill="#E58A3C" /><path d="M75 50q-2-17-21-19-1 11 7 21 8 5 14-2z" fill="#1E293B" /><CatEyes /><CatNose /></>,
  cat_fluffy: c => <>{catEars(c)}<Tuft c={c} n={16} r={26} cy={57} size={5.5} /><Muzzle c={c} rx={12} ry={9} /><CatEyes color="#38BDF8" /><CatNose /></>,
  cat_siamese: c => <>{ears(<><path d="M25 48L16 14q17 4 28 18z" fill={c.point} /><path d="M26 37L21.500 21q9 4 14 10z" fill={PINK} /></>)}<Head c={c} rx={24} /><ellipse cx="50" cy="59" rx="16" ry="17" fill={c.point} opacity=".9" /><CatEyes y={52} color="#7DD3FC" /><CatNose /></>,
  cat_persian: c => <>{ears(<path d="M24 40L25 23q11 2 16 9z" fill={c.main} stroke={c.line} strokeWidth="1.500" />)}<Tuft c={c} n={14} r={28} cy={57} size={6} />{mirror(<ellipse cx="42.500" cy="65" rx="9" ry="8" fill={c.light} />)}<CatEyes y={54} color="#FB923C" /><CatNose y={57} /></>,
  cat_mainecoon: c => <>{ears(<><path d="M25 46L21 14q12 5 21 18z" fill={c.main} stroke={c.line} strokeWidth="1.500" /><path d="M21 16l-3-9 6 7z" fill={c.dark} /><path d="M27 36L25 22q6 4 10 9z" fill={PINK} /></>)}<path d="M50 30Q24 30 23 54l-8 7 9 3-5 9 11 0 2 9 9-4 9 7 9-7 9 4 2-9 11 0-5-9 9-3-8-7Q76 30 50 30z" fill={c.main} stroke={c.line} strokeWidth="1.500" /><path d="M50 32v9M43 33.500l2 7M57 33.500l-2 7" stroke={c.dark} strokeWidth="2.800" strokeLinecap="round" /><Muzzle c={c} rx={12} ry={10} cy={66} /><CatEyes color="#FACC15" /><CatNose /></>,
  cat_british: c => <>{ears(<><path d="M22 44L23 23q12 1 19 9z" fill={c.main} stroke={c.line} strokeWidth="1.500" /><path d="M26 36L27 28q6 1 9 4z" fill={PINK} /></>)}<Head c={c} rx={30} ry={25} cy={56} />{mirror(<ellipse cx="42" cy="67" rx="10" ry="7.500" fill={c.light} />)}<CatEyes color="#F59E0B" /><CatNose /></>,
  cat_fold: c => <><Head c={c} rx={28} ry={25} />{ears(<path d="M25 41q0-12 13-12 5 3 2 8-6 6-15 4z" fill={c.dark} stroke={c.line} />)}<Muzzle c={c} rx={12} ry={8.5} cy={66} /><CatEyes color="#FACC15" /><CatNose /></>,
  cat_bengal: c => <>{catEars(c)}<Head c={c} />{[[50, 36, 3], [41, 39, 2.6], [59, 39, 2.6], [30, 52, 2.6], [70, 52, 2.6], [30, 62, 2.4], [70, 62, 2.4], [36, 70, 2], [64, 70, 2]].map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="none" stroke={c.dark} strokeWidth="2" />)}<Muzzle c={c} rx={11} ry={8} /><CatEyes /><CatNose /></>,
  cat_sphynx: c => <>{ears(<><path d="M27 52Q9 36 12 12q20 5 31 24z" fill={c.main} stroke={c.line} strokeWidth="1.500" /><path d="M27 44Q17 33 17.500 20q12 5 18 16z" fill={PINK} /></>)}<path d="M50 32q24 0 23 20-3 27-23 27T27 52q-1-20 23-20z" fill={c.main} stroke={c.line} strokeWidth="1.500" /><path d="M42 37q8 3 16 0M43 41.500q7 2.500 14 0" stroke={c.dark} strokeWidth="1.400" fill="none" strokeLinecap="round" /><CatEyes y={54} color="#38BDF8" /><CatNose y={63} /></>,
};

const HEART = 'c-3-5-10-1-6 4l6 6 6-6c4-5-3-9-6-4z';
const CONFETTI = [[30, 28, -34, -30, '#F59E0B'], [70, 28, 34, -28, '#10B981'], [42, 20, -16, -34, '#F43F5E'], [58, 20, 18, -34, '#0EA5E9'], [22, 52, -38, 4, '#8B5CF6'], [78, 52, 38, 4, '#F97316']];

// motion: 'hello' | 'cuddle' | 'swap' | 'party'. Cambiando motionKey l'animazione riparte.
// Le animazioni sono in index.css; chi ha "riduci movimento" attivo vede il pet fermo.
export function PetAvatar({ style, coat, theme, size = 64, motion = null, motionKey = 0 }) {
  const t = PASTEL_THEMES[theme] || PASTEL_THEMES.sage;
  const shape = styleOf(style) || styleOf('mixed');
  const base = COATS[coat] || COATS[shape.coat];
  const pale = base === COATS.white || base === COATS.cream;
  const c = { ...base, line: pale ? base.dark : 'none', point: pale || base === COATS.honey ? '#6B4B3A' : base.dark };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0 select-none overflow-visible" aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill={t.bg} stroke={t.border} strokeWidth="2.500" />
      <g key={`${motion}-${motionKey}`} className={motion ? `pet-${motion}` : undefined}>
        {motion === 'party' && CONFETTI.map(([x, y, dx, dy, color]) => <circle key={color} className="pet-confetti" cx={x} cy={y} r="3" fill={color} style={{ '--x': `${dx}px`, '--y': `${dy}px` }} />)}
        <g className="pet-head">{DRAW[shape.id](c)}</g>
        {motion === 'cuddle' && <><path className="pet-heart" d={`M80 24${HEART}`} fill="#F43F5E" /><path className="pet-heart" d={`M20 22${HEART}`} fill="#FB7185" /></>}
      </g>
    </svg>
  );
}
