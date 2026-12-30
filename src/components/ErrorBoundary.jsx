import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { console.error('PetScore', error); }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="card p-6 mt-6 text-center">
        <h1 className="h1">Qualcosa non ha funzionato</h1>
        <p className="hint mt-2 mb-5">I tuoi dati sono al sicuro sul telefono. Torna al catalogo e riprova.</p>
        <button type="button" className="btn-dark w-full" onClick={() => { window.location.hash = '#/'; window.location.reload(); }}>Torna al catalogo</button>
      </div>
    );
  }
}
