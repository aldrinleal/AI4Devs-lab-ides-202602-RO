import React, { useState } from 'react';
import CandidateForm from './components/CandidateForm/CandidateForm';
import './App.css';

function App() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div className="App">
      <header className="dashboard-header">
        <h1>LTI - Sistema de Seguimiento de Talento</h1>
      </header>
      <main className="dashboard-main">
        <div className="dashboard-actions">
          <button className="btn-add-candidate" onClick={() => setShowForm(true)}>
            + Añadir Candidato
          </button>
        </div>
      </main>
      {showForm && <CandidateForm onClose={() => setShowForm(false)} />}
    </div>
  );
}

export default App;
