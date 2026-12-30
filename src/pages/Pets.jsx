import { useApp } from '../AppContext.jsx';
import { go } from '../lib/router.js';
import { PetCard } from '../components/PetCard.jsx';

export default function Pets() {
  const { pets } = useApp();
  return (
    <div>
      <h1 className="h1 mb-4">I tuoi pet</h1>
      <div className="space-y-3">{pets.map(p => <PetCard key={p.id} pet={p} action="Modifica" onClick={() => go(`pet/${p.id}`)} />)}</div>
      <button type="button" className="btn-dark w-full mt-4" onClick={() => go('pet/nuovo')}>Aggiungi un pet</button>
    </div>
  );
}
