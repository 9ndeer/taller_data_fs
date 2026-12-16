import { useState } from 'react';
import Plot from 'react-plotly.js';
import './App.css';
import locations from './location.json';

const emptyInputs = { surface: '', bedrooms: '', restrooms: '', location_name: '' };
const euro = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2 });

function Icon({ name, size = 22 }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-7h6v7"/></>,
    ruler: <><rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 7v4m5-4v3m5-3v4"/></>,
    bed: <><path d="M3 18V7m18 11v-6a2 2 0 0 0-2-2H8v6m-5 0h18M3 18v2m18-2v2"/><rect x="5" y="7" width="4" height="5" rx="1"/></>,
    bath: <><path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zm2 0V6a3 3 0 0 1 6 0M7 19l-1 2m12-2 1 2"/></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/></>,
    arrow: <><path d="M4 12h15m-6-6 6 6-6 6"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    chart: <><path d="M3 3v18h18M7 16l5-5 4 2 5-7"/></>,
    info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
    bookmark: <><path d="M6 4h12v17l-6-4-6 4z"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const fields = [
  { name: 'surface', label: 'Superficie', icon: 'ruler', placeholder: 'Ej. 80', unit: 'm²', type: 'number', min: 1 },
  { name: 'bedrooms', label: 'Habitaciones', icon: 'bed', placeholder: 'Ej. 3', type: 'number', min: 0 },
  { name: 'restrooms', label: 'Baños', icon: 'bath', placeholder: 'Ej. 2', type: 'number', min: 0 },
  { name: 'location_name', label: 'Ubicación', icon: 'pin', placeholder: 'Selecciona una provincia', type: 'select', options: locations },
];

function App() {
  const [inputs, setInputs] = useState(emptyInputs);
  const [multipleInputs, setMultipleInputs] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [graph, setGraph] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [predictedInputs, setPredictedInputs] = useState(null);
  const [saveMessage, setSaveMessage] = useState('');

  const handleChange = (e) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
    setSaveMessage('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError('');
    setPrediction(null);
    setGraph(null);
    setSaveMessage('');
    try {
      const url = new URL('http://localhost:5000/predict');
      Object.entries(inputs).forEach(([name, value]) => url.searchParams.set(name, value.trim()));
      const response = await fetch(url, { method: 'GET' });
      if (!response.ok) throw new Error('Error de la API');
      const data = await response.json();
      const prices = Array.isArray(data.prediction) ? data.prediction : [data.prediction];
      if (!prices.length || prices.some(price => typeof price !== 'number' || !Number.isFinite(price))) {
        throw new Error('Predicción no válida');
      }
      setPrediction(prices);
      setPredictedInputs({ ...inputs });
      // La gráfica es opcional: la API actual solo devuelve el precio.
      if (data.graph) {
        try { setGraph(typeof data.graph === 'string' ? JSON.parse(data.graph) : data.graph); }
        catch { setGraph(null); }
      }
    } catch {
      setError('No hemos podido calcular el alquiler. Comprueba los datos y que la API esté en marcha.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (e) => {
    if (!e.currentTarget.form.reportValidity()) return;
    setMultipleInputs(previous => [...previous, { ...inputs }]);
    setInputs(emptyInputs);
    setSaveMessage('Vivienda guardada en esta sesión.');
    setError('');
  };

  return (
    <div className="App">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#inicio" aria-label="Habita, inicio">
            <span className="brand-icon"><Icon name="home" size={23} /></span>
            <span>habita<span className="brand-dot">.</span></span>
          </a>
          <span className="topbar-tag"><span className="status-dot" /> Data &amp; Full Stack</span>
        </div>
      </header>
      <main id="inicio" className="page">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-line" /> ESTIMADOR DE ALQUILER</span>
            <h1>¿Cuánto cuesta<br className="desktop-break" /> <em>tu alquiler?</em></h1>
            <p>Calcula el alquiler mensual de una vivienda según su provincia, superficie, habitaciones y baños, con un modelo entrenado con unas 94.000 viviendas.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <svg viewBox="22 6 296 166" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="190" cy="92" r="80" fill="#f6c4d9"/>
              <path d="M30 162h280" stroke="#d98db0" strokeWidth="2" strokeLinecap="round"/>
              <path d="M76 86v76h140V86" fill="#fff8f3" stroke="#64213f" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M204 76V30h14v57" fill="#fff8f3" stroke="#64213f" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M64 90 146 28l82 62z" fill="#e79ab9" stroke="#64213f" strokeWidth="2" strokeLinejoin="round"/>
              <rect x="92" y="100" width="28" height="30" rx="3" fill="#fbe0ec" stroke="#64213f" strokeWidth="2"/>
              <path d="M106 100v30m-14-15h28" stroke="#64213f" strokeWidth="2"/>
              <rect x="172" y="100" width="28" height="30" rx="3" fill="#fbe0ec" stroke="#64213f" strokeWidth="2"/>
              <path d="M186 100v30m-14-15h28" stroke="#64213f" strokeWidth="2"/>
              <path d="M132 162v-34a14 14 0 0 1 28 0v34z" fill="#c45484" stroke="#64213f" strokeWidth="2" strokeLinejoin="round"/>
              <circle cx="153" cy="146" r="2" fill="#fff8f3"/>
              <rect x="238" y="96" width="72" height="44" rx="10" fill="#fff" stroke="#64213f" strokeWidth="2"/>
              <path d="m238 118-12 7 12 7" fill="#fff" stroke="#64213f" strokeWidth="2" strokeLinejoin="round"/>
              <text x="274" y="126" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="26" fill="#a33566">€</text>
              <path d="M270 18c-12 0-21 9-21 21 0 15 21 35 21 35s21-20 21-35c0-12-9-21-21-21z" fill="#a33566" stroke="#64213f" strokeWidth="2" strokeLinejoin="round"/>
              <circle cx="270" cy="39" r="7" fill="#fff8f3" stroke="#64213f" strokeWidth="2"/>
            </svg>
          </div>
        </section>

        <div className="workspace">
          <section className="panel form-panel" aria-labelledby="form-title">
            <div className="panel-heading">
              <span className="panel-icon"><Icon name="home" /></span>
              <div><h2 id="form-title">Características de la vivienda</h2><p>Introduce los datos para calcular una estimación.</p></div>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="field-grid">
                {fields.map(field => (
                  <div className="field" key={field.name}>
                    <label htmlFor={field.name}>{field.label}</label>
                    <div className="input-wrap">
                      <span className="input-icon"><Icon name={field.icon} size={19} /></span>
                      {field.type === 'select' ? (
                        <select id={field.name} name={field.name} value={inputs[field.name]} onChange={handleChange} required>
                          <option value="" disabled>{field.placeholder}</option>
                          {field.options.map(option => <option key={option} value={option}>{option}</option>)}
                        </select>
                      ) : (
                        <input id={field.name} name={field.name} type={field.type} min={field.min} step={field.type === 'number' ? 1 : undefined} value={inputs[field.name]} onChange={handleChange} placeholder={field.placeholder} required />
                      )}
                      {field.unit && <span className="input-unit">{field.unit}</span>}
                    </div>
                  </div>
                ))}
              </div>
              <div className="form-actions">
                <button className="button primary" type="submit" disabled={loading}>{loading ? 'Calculando…' : 'Calcular alquiler'} <Icon name="arrow" size={20} /></button>
                <button className="button secondary" type="button" onClick={handleSave} disabled={loading}><Icon name="plus" size={19} /> Guardar vivienda</button>
              </div>
              {saveMessage && <p className="save-message" role="status">{saveMessage}</p>}
            </form>
          </section>

          <section className="panel result-panel" aria-labelledby="result-title" aria-busy={loading}>
            <div className="panel-heading result-heading">
              <span className="panel-icon result-icon"><Icon name="chart" /></span>
              <div><h2 id="result-title">Tu estimación</h2><p>Resultado del modelo predictivo.</p></div>
            </div>
            <div className="result-content" aria-live="polite">
              <span className="result-label">ALQUILER MENSUAL ESTIMADO</span>
              {prediction ? (
                <div className="prediction">
                  {prediction.map((price, index) => <p className="price" key={index}>{euro.format(price)} <span>/ mes</span></p>)}
                  {predictedInputs && <p className="result-detail"><Icon name="pin" size={17} /> {predictedInputs.location_name} · {predictedInputs.surface} m² · {predictedInputs.bedrooms} hab.</p>}
                </div>
              ) : <><p className="price placeholder-price">— <span>€ / mes</span></p><p className="result-detail">{loading ? 'Consultando el modelo…' : 'Completa el formulario para ver el precio estimado.'}</p></>}
              {error && <p className="error-message" role="alert">{error}</p>}
            </div>
            <div className="result-footer"><Icon name="info" size={18} /><p>Estimación orientativa basada en datos de octubre de 2022. No representa una tasación ni el precio actual de mercado.</p></div>
          </section>
        </div>

        <section className="panel saved-panel" aria-labelledby="saved-title">
          <div className="panel-heading saved-heading">
            <span className="panel-icon"><Icon name="bookmark" /></span>
            <div><h2 id="saved-title">Viviendas guardadas</h2><p>Consulta y reutiliza los datos guardados durante esta sesión.</p></div>
            <span className="count">{multipleInputs.length}</span>
          </div>
          {multipleInputs.length ? <ul className="saved-list">{multipleInputs.map((home, index) => (
            <li key={index} className="saved-item">
              <span className="saved-home-icon"><Icon name="home" size={20} /></span>
              <div className="saved-data"><strong>{home.location_name}</strong><span>{home.surface} m² · {home.bedrooms} hab. · {home.restrooms} baños</span></div>
              <button type="button" className="reuse-button" disabled={loading} onClick={() => { setInputs({ ...home }); setSaveMessage('Datos recuperados en el formulario.'); setError(''); }}>Usar datos <Icon name="arrow" size={16} /></button>
            </li>
          ))}</ul> : <div className="saved-empty"><Icon name="bookmark" size={20} /><span>Todavía no has guardado ninguna vivienda.</span></div>}
        </section>

        {graph?.data && <section className="panel graph-panel"><h2>Gráfica de resultados</h2><Plot data={graph.data} layout={{ ...graph.layout, autosize: true, paper_bgcolor: 'transparent', plot_bgcolor: 'transparent', font: { ...graph.layout?.font, family: 'system-ui, sans-serif', color: '#254b3b' } }} config={{ responsive: true, displaylogo: false }} useResizeHandler style={{ width: '100%', height: '360px' }} /></section>}
        <footer className="footer"><span>habita<span className="brand-dot">.</span> <span className="footer-divider">/</span> Taller Data &amp; Full Stack</span><span>Modelo de alquiler · España · 2022</span></footer>
      </main>
    </div>
  );
}

export default App;
