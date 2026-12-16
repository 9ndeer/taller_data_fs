import pandas as pd
from flask import Flask, jsonify,request
from flask_cors import CORS

app = Flask(__name__)
cors = CORS(app)


@app.route('/')
def home():
    return jsonify({'message': 'Welcome to the housing API!'})


# Cargar el modelo
model = pd.read_pickle('models/model.pkl')

@app.route('/predict', methods=['GET'])
def predict():
    input_data = pd.DataFrame([{
        'surface': int(request.args['surface']),
        'bedrooms': int(request.args['bedrooms']),
        'restrooms': int(request.args['restrooms']),
        'location_name': request.args['location_name'],
    }])
    prediction = model.predict(input_data)

    return jsonify({'prediction': float(prediction[0])})

if __name__ == '__main__':
    app.run(debug=True, host="0.0.0.0")