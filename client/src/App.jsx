import { useState } from 'react';
import Plot from 'react-plotly.js';
import './App.css';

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
  { name: 'location_name', label: 'Ubicación', icon: 'pin', placeholder: 'Ej. Madrid', type: 'text' },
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
            <span className="eyebrow"><span className="eyebrow-line" /> INTELIGENCIA INMOBILIARIA</span>
            <h1>¿Cuánto cuesta<br className="desktop-break" /> <em>vivir aquí?</em></h1>
            <p>Estima el precio mensual de una vivienda de alquiler a partir de sus características y un modelo predictivo de datos.</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <svg viewBox="0 0 340 190" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="226" cy="91" r="79" fill="#dcebe1"/>
              <path d="M38 160h268M72 169h209" stroke="#9db9a5" strokeWidth="1.4" strokeLinecap="round"/>
              <path d="M76 85l65-48 65 48v75H76z" fill="#f9f6ec" stroke="#225442" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M141 37l65 48 53-26-65-43z" fill="#6b9b80" stroke="#225442" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M206 85l53-26v101h-53z" fill="#a9c8b3" stroke="#225442" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M68 90l73-54 73 54" stroke="#225442" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              <rect x="92" y="99" width="28" height="30" rx="2" fill="#dcebe1" stroke="#225442" strokeWidth="1.6"/>
              <path d="M106 99v30m-14-15h28" stroke="#225442" strokeWidth="1.4"/>
              <rect x="155" y="99" width="27" height="30" rx="2" fill="#dcebe1" stroke="#225442" strokeWidth="1.6"/>
              <path d="M168.5 99v30m-13.5-15h27" stroke="#225442" strokeWidth="1.4"/>
              <path d="M130 160v-32h19v32" fill="#c58360" stroke="#225442" strokeWidth="1.6" strokeLinejoin="round"/>
              <path d="M225 105l17-8v27l-17 8z" fill="#e9f2e9" stroke="#225442" strokeWidth="1.5"/>
              <path d="M48 160v-35m0 15c-20-2-22-20-20-28 15 1 24 11 20 28zm0-6c18-1 26-15 25-26-15 1-24 10-25 26z" fill="#82aa91" stroke="#225442" strokeWidth="1.5" strokeLinejoin="round"/>
              <rect x="242" y="22" width="76" height="51" rx="10" fill="#fff" stroke="#c5d8ca"/>
              <path d="M253 61h54" stroke="#d7e3da" strokeLinecap="round"/>
              <rect x="255" y="48" width="8" height="13" rx="2" fill="#a9c8b3"/><rect x="269" y="40" width="8" height="21" rx="2" fill="#82aa91"/><rect x="283" y="45" width="8" height="16" rx="2" fill="#6b9b80"/><rect x="297" y="32" width="8" height="29" rx="2" fill="#225442"/>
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
                      <input id={field.name} name={field.name} type={field.type} min={field.min} step={field.type === 'number' ? 1 : undefined} value={inputs[field.name]} onChange={handleChange} placeholder={field.placeholder} required />
                      {field.unit && <span className="input-unit">{field.unit}</span>}
                    </div>
                  </div>
                ))}
              </div>
              <p className="field-note"><Icon name="info" size={17} /> Introduce la ubicación tal y como aparece en los datos del modelo.</p>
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
