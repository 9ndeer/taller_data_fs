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
PROVINCIAS = sorted(datos['location_name'].unique())


def euros(valor):
    return f'{valor:,.0f} €'.replace(',', '.')


@app.route('/predict', methods=['GET'])
def predict():
    superficie = int(request.args['surface'])
    habitaciones = int(request.args['bedrooms'])
    banos = int(request.args['restrooms'])
    provincia = request.args['location_name']

    if provincia not in PROVINCIAS:
        return jsonify({'error': f"No conozco la provincia '{provincia}'"}), 400

    def piso(m2, prov):
        return {'surface': m2, 'bedrooms': habitaciones, 'restrooms': banos, 'location_name': prov}

    precio = float(model.predict(pd.DataFrame([piso(superficie, provincia)]))[0])

    # Anuncios reales de la provincia
    anuncios = datos.loc[datos['location_name'] == provincia, 'price']
    mediana = anuncios.median()
    percentil = (anuncios < precio).mean() * 100

    # El mismo piso con otras superficies
    superficies = sorted(set(range(30, 251, 10)) | {superficie})
    precios_m2 = model.predict(pd.DataFrame([piso(m2, provincia) for m2 in superficies]))

    # El mismo piso en todas las provincias: las 5 más caras, las 5 más baratas y la tuya
    por_provincia = pd.Series(model.predict(pd.DataFrame([piso(superficie, p) for p in PROVINCIAS])),
                              index=PROVINCIAS).sort_values()
    seleccion = pd.concat([por_provincia.head(5), por_provincia.tail(5), por_provincia[[provincia]]])
    seleccion = seleccion[~seleccion.index.duplicated()].sort_values()

    fig = make_subplots(
        rows=2, cols=2,
        specs=[[{'type': 'domain'}, {'type': 'xy'}], [{'type': 'xy'}, {'type': 'xy'}]],
        subplot_titles=(
            f'Tu precio frente a la mediana de {provincia}',
            f'Más caro que el {percentil:.0f} % de los anuncios de {provincia}',
            '¿Y si tuviera otros m²?',
            'Tu piso en otras provincias',
        ),
        vertical_spacing=0.22, horizontal_spacing=0.16,  # separación entre gráficas
    )

    # 1. Indicador: tu precio, diferencia con la mediana y zona habitual (P25–P75)
    tope = max(precio, anuncios.quantile(0.95)) * 1.1
    fig.add_trace(go.Indicator(
        mode='gauge+number+delta', value=precio,
        number={'suffix': ' €', 'valueformat': ',.0f'},
        delta={'reference': mediana, 'valueformat': ',.0f', 'suffix': ' €',
               'increasing': {'color': 'crimson'}, 'decreasing': {'color': 'seagreen'}},
        gauge={'axis': {'range': [0, tope]}, 'bar': {'color': 'crimson'},
               'steps': [{'range': [anuncios.quantile(0.25), anuncios.quantile(0.75)], 'color': 'lightgray'}],
               'threshold': {'line': {'color': 'black', 'width': 3}, 'value': mediana}},
    ), row=1, col=1)

    # 2. Histograma de los anuncios de la provincia con tu precio
    fig.add_trace(go.Histogram(x=anuncios.tolist(), nbinsx=50, marker_color='lightsteelblue',
                               name='Anuncios'), row=1, col=2)
    fig.add_vline(x=precio, line_color='crimson', line_width=3, row=1, col=2)
    fig.add_vline(x=mediana, line_color='dimgray', line_dash='dash', row=1, col=2)

    # 3. Precio estimado según la superficie
    fig.add_trace(go.Scatter(x=superficies, y=precios_m2.tolist(), mode='lines',
                             line=dict(color='steelblue', width=3), name='Precio estimado'), row=2, col=1)
    fig.add_trace(go.Scatter(x=[superficie], y=[precio], mode='markers', name='Tu vivienda',
                             marker=dict(color='crimson', size=18, symbol='star')), row=2, col=1)

    # 4. Comparativa entre provincias
    colores = ['crimson' if p == provincia else 'steelblue' for p in seleccion.index]
    fig.add_trace(go.Bar(x=seleccion.tolist(), y=seleccion.index.tolist(), orientation='h',
                         marker_color=colores, text=[euros(v) for v in seleccion],
                         textposition='outside', textfont=dict(size=11), constraintext='none',
                         cliponaxis=False, name='Provincias'), row=2, col=2)
    fig.update_yaxes(dtick=1, tickfont=dict(size=11), row=2, col=2)  # que salgan todas las provincias

    fig.update_xaxes(title_text='Precio (€)', range=[0, max(precio, anuncios.quantile(0.99)) * 1.1], row=1, col=2)
    fig.update_yaxes(title_text='Anuncios', row=1, col=2)
    fig.update_xaxes(title_text='Superficie (m²)', row=2, col=1)
    fig.update_yaxes(title_text='Precio estimado (€)', row=2, col=1)
    fig.update_xaxes(title_text='Precio estimado (€)', range=[0, seleccion.max() * 1.25], row=2, col=2)
    fig.update_layout(
        title=f'Precio estimado: {euros(precio)} · {superficie} m², {habitaciones} hab., {banos} baño{"s" if banos != 1 else ""} en {provincia}',
        height=900, showlegend=False, separators=',.', bargap=0.05,
        margin=dict(t=100, b=60, l=60, r=40),
    )
    fig.update_annotations(yshift=14)  # separa los títulos de las gráficas

    graph = json.loads(fig.to_json())

    return jsonify({'prediction': precio, 'graph': graph})

if __name__ == '__main__':
    app.run(debug=True, host="0.0.0.0")
