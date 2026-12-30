export const PASTEL_THEMES = {
  peach: { name: 'Pesca', bg: '#FFF0E5', accent: '#F97316', border: '#FFD8B8', text: '#9A3412' },
  sage: { name: 'Salvia', bg: '#E8F8F0', accent: '#10B981', border: '#BCEBD3', text: '#065F46' },
  lavender: { name: 'Lavanda', bg: '#F4EEFF', accent: '#8B5CF6', border: '#DDD0FF', text: '#5B21B6' },
  sky: { name: 'Cielo', bg: '#E6F4FE', accent: '#0EA5E9', border: '#BFE3FD', text: '#075985' },
  butter: { name: 'Burro', bg: '#FFF9DB', accent: '#F59E0B', border: '#FDE68A', text: '#92400E' },
  rose: { name: 'Rosa Cipria', bg: '#FFEBEF', accent: '#F43F5E', border: '#FECDD3', text: '#9F1239' }
};

export const AVATAR_STYLES = [
  { id: 'pinscher', label: 'Pinscher / Toy', species: 'dog' },
  { id: 'retriever', label: 'Labrador / Golden', species: 'dog' },
  { id: 'shepherd', label: 'Pastore / Lupo', species: 'dog' },
  { id: 'bulldog', label: 'Bulldog / Carlino', species: 'dog' },
  { id: 'poodle', label: 'Barboncino', species: 'dog' },
  { id: 'dachshund', label: 'Bassotto', species: 'dog' },
  { id: 'cat_tabby', label: 'Gatto Europeo', species: 'cat' },
  { id: 'cat_fluffy', label: 'Pelo Lungo', species: 'cat' }
];


export const PetAvatar = ({ style = 'pinscher', theme = 'peach', size = 64 }) => {
  const t = PASTEL_THEMES[theme] || PASTEL_THEMES.peach;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0 select-none" aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill={t.bg} stroke={t.border} strokeWidth="2.5" />
      {style === 'pinscher' && (
        <g>
          <polygon points="22,42 13,10 40,28" fill="#1E293B" />
          <polygon points="24,38 17,16 36,28" fill="#FDA4AF" />
          <polygon points="78,42 87,10 60,28" fill="#1E293B" />
          <polygon points="76,38 83,16 64,28" fill="#FDA4AF" />
          <ellipse cx="50" cy="56" rx="25" ry="23" fill="#1E293B" />
          <circle cx="40" cy="45" r="4" fill="#D97706" />
          <circle cx="60" cy="45" r="4" fill="#D97706" />
          <ellipse cx="50" cy="65" rx="16" ry="11" fill="#D97706" />
          <circle cx="40" cy="52" r="3.5" fill="#FFFFFF" />
          <circle cx="40" cy="52" r="2" fill="#0F172A" />
          <circle cx="60" cy="52" r="3.5" fill="#FFFFFF" />
          <circle cx="60" cy="52" r="2" fill="#0F172A" />
          <ellipse cx="50" cy="60" rx="5" ry="3.5" fill="#0F172A" />
        </g>
      )}
      {style === 'retriever' && (
        <g>
          <ellipse cx="22" cy="52" rx="10" ry="18" transform="rotate(14 22 52)" fill="#D97706" />
          <ellipse cx="78" cy="52" rx="10" ry="18" transform="rotate(-14 78 52)" fill="#D97706" />
          <circle cx="50" cy="54" r="26" fill="#F59E0B" />
          <ellipse cx="50" cy="64" rx="14" ry="11" fill="#FEF3C7" />
          <circle cx="39" cy="49" r="3.2" fill="#1E293B" />
          <circle cx="61" cy="49" r="3.2" fill="#1E293B" />
          <ellipse cx="50" cy="59" rx="5.5" ry="4" fill="#1E293B" />
        </g>
      )}
      {style === 'shepherd' && (
        <g>
          <polygon points="24,42 18,12 42,30" fill="#475569" />
          <polygon points="76,42 82,12 58,30" fill="#475569" />
          <ellipse cx="50" cy="56" rx="26" ry="24" fill="#B45309" />
          <polygon points="50,32 34,54 50,74 66,54" fill="#334155" />
          <circle cx="40" cy="51" r="3" fill="#FFFFFF" />
          <circle cx="60" cy="51" r="3" fill="#FFFFFF" />
          <ellipse cx="50" cy="63" rx="6" ry="4" fill="#0F172A" />
        </g>
      )}
      {style === 'bulldog' && (
        <g>
          <polygon points="22,34 16,20 34,26" fill="#78716C" />
          <polygon points="78,34 84,20 66,26" fill="#78716C" />
          <rect x="22" y="30" width="56" height="46" rx="22" fill="#D6D3D1" />
          <ellipse cx="50" cy="61" rx="18" ry="12" fill="#44403C" />
          <circle cx="37" cy="48" r="3.5" fill="#1C1917" />
          <circle cx="63" cy="48" r="3.5" fill="#1C1917" />
          <ellipse cx="50" cy="56" rx="5" ry="3.5" fill="#1C1917" />
        </g>
      )}
      {style === 'poodle' && (
        <g>
          <circle cx="23" cy="55" r="11" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="77" cy="55" r="11" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="50" cy="55" r="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="40" cy="29" r="9" fill="#FFFFFF" />
          <circle cx="60" cy="29" r="9" fill="#FFFFFF" />
          <circle cx="50" cy="26" r="11" fill="#FFFFFF" />
          <circle cx="41" cy="52" r="3" fill="#1E293B" />
          <circle cx="59" cy="52" r="3" fill="#1E293B" />
          <ellipse cx="50" cy="60" rx="4.5" ry="3.2" fill="#1E293B" />
        </g>
      )}
      {style === 'dachshund' && (
        <g>
          <ellipse cx="19" cy="56" rx="9" ry="21" transform="rotate(8 19 56)" fill="#7C2D12" />
          <ellipse cx="81" cy="56" rx="9" ry="21" transform="rotate(-8 81 56)" fill="#7C2D12" />
          <ellipse cx="50" cy="55" rx="24" ry="22" fill="#9A3412" />
          <ellipse cx="50" cy="64" rx="13" ry="10" fill="#FDBA74" />
          <circle cx="40" cy="50" r="3" fill="#1E293B" />
          <circle cx="60" cy="50" r="3" fill="#1E293B" />
          <ellipse cx="50" cy="60" rx="5" ry="3.5" fill="#1E293B" />
        </g>
      )}
      {(style === 'cat' || style === 'cat_tabby') && (
        <g>
          <polygon points="24,44 19,16 44,30" fill="#64748B" />
          <polygon points="76,44 81,16 56,30" fill="#64748B" />
          <ellipse cx="50" cy="56" rx="26" ry="22" fill="#94A3B8" />
          <ellipse cx="40" cy="52" rx="4" ry="4.5" fill="#ECFDF5" />
          <ellipse cx="40" cy="52" rx="1.8" ry="3.5" fill="#065F46" />
          <ellipse cx="60" cy="52" rx="4" ry="4.5" fill="#ECFDF5" />
          <ellipse cx="60" cy="52" rx="1.8" ry="3.5" fill="#065F46" />
          <polygon points="47,59 53,59 50,63" fill="#F43F5E" />
        </g>
      )}
      {style === 'cat_fluffy' && (
        <g>
          <polygon points="24,42 18,16 42,30" fill="#CBD5E1" />
          <polygon points="76,42 82,16 58,30" fill="#CBD5E1" />
          <ellipse cx="50" cy="57" rx="29" ry="24" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="40" cy="52" r="4" fill="#0284C7" />
          <circle cx="40" cy="52" r="1.8" fill="#0F172A" />
          <circle cx="60" cy="52" r="4" fill="#0284C7" />
          <circle cx="60" cy="52" r="1.8" fill="#0F172A" />
          <polygon points="47,59 53,59 50,63" fill="#FDA4AF" />
        </g>
      )}
    </svg>
  );
};
