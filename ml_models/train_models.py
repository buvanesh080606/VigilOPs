import os
import pickle
import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest, RandomForestClassifier
from sklearn.linear_model import LinearRegression

# Ensure model directory exists
MODEL_DIR = os.path.dirname(os.path.abspath(__file__))

def train_anomaly_model():
    # Generate synthetic training data for normal + anomalous infrastructure metrics
    np.random.seed(42)
    # 1000 normal telemetry points: CPU (10-60%), Mem (20-65%), Net (10-50MB/s), Latency (5-35ms), Error (0-2%)
    normal_data = np.hstack([
        np.random.uniform(10, 60, (1000, 1)),
        np.random.uniform(20, 65, (1000, 1)),
        np.random.uniform(10, 50, (1000, 1)),
        np.random.uniform(5, 35, (1000, 1)),
        np.random.uniform(0, 2, (1000, 1))
    ])
    
    # 100 anomalous points: CPU (80-100%), Mem (80-99%), Net (80-200MB/s), Latency (100-500ms), Error (5-25%)
    anomaly_data = np.hstack([
        np.random.uniform(80, 100, (100, 1)),
        np.random.uniform(80, 99, (100, 1)),
        np.random.uniform(80, 200, (100, 1)),
        np.random.uniform(100, 500, (100, 1)),
        np.random.uniform(5, 25, (100, 1))
    ])
    
    X = np.vstack([normal_data, anomaly_data])
    
    clf = IsolationForest(n_estimators=100, contamination=0.09, random_state=42)
    clf.fit(X)
    
    filepath = os.path.join(MODEL_DIR, "anomaly_model.pkl")
    with open(filepath, "wb") as f:
        pickle.dump(clf, f)
    print(f"Anomaly model saved to {filepath}")

def train_failure_model():
    np.random.seed(42)
    # Features: [cpu, memory, disk, latency, error_rate]
    # Labels: 0 (No Failure), 1 (Failure Impending)
    N = 2000
    cpu = np.random.uniform(10, 100, N)
    memory = np.random.uniform(10, 100, N)
    disk = np.random.uniform(20, 100, N)
    latency = np.random.uniform(2, 400, N)
    errors = np.random.uniform(0, 20, N)
    
    # Failure condition logic
    failure_score = (cpu * 0.3) + (memory * 0.3) + (disk * 0.15) + (latency / 4.0 * 0.15) + (errors * 5.0 * 0.1)
    labels = (failure_score > 60).astype(int)
    
    X = np.column_stack([cpu, memory, disk, latency, errors])
    
    rf = RandomForestClassifier(n_estimators=100, max_depth=8, random_state=42)
    rf.fit(X, labels)
    
    filepath = os.path.join(MODEL_DIR, "failure_model.pkl")
    with open(filepath, "wb") as f:
        pickle.dump(rf, f)
    print(f"Failure prediction model saved to {filepath}")

def train_capacity_model():
    # Linear Regression for storage/resource trend projection over 60 days
    np.random.seed(42)
    days = np.arange(1, 61).reshape(-1, 1)
    # Storage growth baseline 500GB + 4.5GB/day + noise
    storage_gb = 500 + 4.5 * days.flatten() + np.random.normal(0, 5, 60)
    
    lr = LinearRegression()
    lr.fit(days, storage_gb)
    
    filepath = os.path.join(MODEL_DIR, "capacity_model.pkl")
    with open(filepath, "wb") as f:
        pickle.dump(lr, f)
    print(f"Capacity model saved to {filepath}")

if __name__ == "__main__":
    train_anomaly_model()
    train_failure_model()
    train_capacity_model()
    print("All ML models trained successfully!")
