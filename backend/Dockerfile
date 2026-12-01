FROM python:3.13-slim

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/app ./app
COPY ml_models ./ml_models
COPY database ./database

EXPOSE 8000

CMD ["python", "app/start.py"]
