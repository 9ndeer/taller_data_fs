# API de predicción de precios de alquiler (Flask + scikit-learn)

# Python 3.12: el modelo se entrenó con scikit-learn 1.9.1, que necesita Python 3.11 o superior
FROM python:3.12-slim

WORKDIR /app

# Dependencias primero, para aprovechar la caché de Docker al reconstruir
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Código de la API, modelo entrenado y anuncios para la gráfica
COPY app.py .
COPY models/model.pkl ./models/
COPY static/datos_graficas.csv.gz ./static/

EXPOSE 5000

CMD ["python", "app.py"]
