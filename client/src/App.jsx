import React, { useState } from 'react';
import Plot from 'react-plotly.js';

function App() {
  const [inputs, setInputs] = useState({
    surface: '',
    bedrooms: '',
    restrooms: '',
    location_name: ''
  });
  const [multipleInputs, setMultipleInputs] = useState({
    surface: [],
    bedrooms: [],
    restrooms: [],
    location_name: []
  });

  const [prediction, setPrediction] = useState(null);
  const [graph, setGraph] = useState(null);

  const handleChange = (e) => {
    setInputs({
      ...inputs,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log("Estamoooooooos en el haaaaaadnleSumit");
    

    const url = new URL("http://localhost:5000/predict");
        url.searchParams.set("surface", surface);
        url.searchParams.set("bedrooms", bedrooms);
        url.searchParams.set("restrooms", restrooms);
        url.searchParams.set("location_name", location_name);

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
 
    console.log(data.prediction)
    setPrediction(data.prediction);

    const graph = JSON.parse(data.graph);
    setGraph(graph);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if(!inputs.surface || !inputs.bedrooms || !inputs.restrooms || !inputs.location_name) return;
    setMultipleInputs({
      surface: [...multipleInputs.surface, inputs.surface],
      bedrooms: [...multipleInputs.bedrooms, inputs.bedrooms],
      restrooms: [...multipleInputs.restrooms, inputs.restrooms],
      location_name: [...multipleInputs.location_name, inputs.location_name]
    });
    setInputs({
      surface: '',
      bedrooms: '',
      restrooms: '',
      location_name: ''
    });
    

    // Lógica adicional si se requiere
  };

  return (
    <div className="App">
      <h1>Housing Price Prediction</h1>
      <form onSubmit={handleSubmit}>
        <label htmlFor="surface">Surface:</label>
        <input type="text" id="surface" name="surface" value={inputs.surface} onChange={handleChange} />

        <label htmlFor="bedrooms">Bedrooms:</label>
        <input type="text" id="bedrooms" name="bedrooms" value={inputs.bedrooms} onChange={handleChange} />

        <label htmlFor="restrooms">Restrooms:</label>
        <input type="text" id="restrooms" name="restrooms" value={inputs.restrooms} onChange={handleChange} />

         <label htmlFor="location_name">Location:</label>
        <input type="text" id="location_name" name="location_name" value={inputs.location_name} onChange={handleChange} />

        <button onClick={handleSave}>Save</button>
        <button onClick={handleSubmit} type="submit">Predict</button>
      </form>
      {multipleInputs.surface.length > 0 && (
        <div>
          <h2>Multiple Inputs</h2>
          <ul>
            {multipleInputs.surface.map((surface, index) => (
              <li key={index}>
                <p>Surface: {surface} | Bedrooms: {multipleInputs.bedrooms[index]} | Restrooms: {multipleInputs.restrooms[index]}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {prediction && (
        <section className="prediction">
        <h2>Predicted Price: </h2>
        {prediction.map((price, index) => (
          <p key={index}>{parseFloat(price).toFixed(2)}€</p>
        ))}
      </section>

      )}

      {graph && (
        <Plot
          data={graph.data}
          layout={graph.layout}
        />
      )}
    </div>
  );
}

export default App;