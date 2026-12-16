import json

import pandas as pd
import plotly.graph_objects as go
from plotly.subplots import make_subplots
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
app.json.sort_keys = False  # respeta el orden: primero prediction, luego graph
cors = CORS(app)


@app.route('/')
def home():
    return jsonify({'message': 'Welcome to the housing API!'})


# Cargar el modelo y los anuncios para la gráfica
model = pd.read_pickle('models/model.pkl')
datos = pd.read_csv('static/datos_graficas.csv.gz')

@app.route('/predict', methods=['GET'])
def predict():
    input_data = pd.DataFrame([{
        'surface': int(request.args['surface']),
        'bedrooms': int(request.args['bedrooms']),
        'restrooms': int(request.args['restrooms']),
        'location_name': request.args['location_name'],
    }])
    precio = float(model.predict(input_data)[0])
    superficie = int(request.args['surface'])
    provincia = request.args['location_name']
    anuncios = datos[datos['location_name'] == provincia]

    fig = make_subplots(rows=1, cols=2, subplot_titles=(
        f'Precio de alquiler en {provincia}',
        f'Precio y superficie en {provincia}',
    ))

    # Tu precio entre los anuncios de la provincia
    fig.add_trace(go.Histogram(x=anuncios['price'].tolist(), nbinsx=50, name='Anuncios',
                               marker_color='lightsteelblue'), row=1, col=1)
    fig.add_vline(x=precio, line_color='crimson', line_width=3, row=1, col=1)

    # Tu vivienda frente a los anuncios según la superficie
    muestra = anuncios.sample(min(len(anuncios), 1500), random_state=42)
    fig.add_trace(go.Scatter(x=muestra['surface'].tolist(), y=muestra['price'].tolist(), mode='markers',
                             name='Anuncios', marker=dict(color='steelblue', opacity=0.3, size=5)), row=1, col=2)
    fig.add_trace(go.Scatter(x=[superficie], y=[precio], mode='markers', name='Tu vivienda',
                             marker=dict(color='crimson', size=18, symbol='star')), row=1, col=2)

    fig.update_layout(title=f'Precio estimado: {precio:.0f} €', showlegend=False)
    fig.update_xaxes(title_text='Precio (€)', row=1, col=1)
    fig.update_yaxes(title_text='Anuncios', row=1, col=1)
    fig.update_xaxes(title_text='Superficie (m²)', row=1, col=2)
    fig.update_yaxes(title_text='Precio (€)', row=1, col=2)

    graph = json.loads(fig.to_json())

    return jsonify({'prediction': precio, 'graph': graph})

if __name__ == '__main__':
    app.run(debug=True, host="0.0.0.0")