import asyncio
import json
from fastapi import FastAPI, Depends, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from .database import engine, get_db, Base
from .metrics import get_servers_metrics, get_docker_containers, get_system_health_summary, get_real_host_metrics
from .ml_engine import detect_anomaly, predict_failure, forecast_capacity
from .copilot import analyze_incident_copilot
from .twin import twin_engine
from .impact import calculate_business_impact
from .auto_healing import execute_auto_recovery, get_healing_history
from .memory import search_incident_memory, add_new_incident_memory, seed_incident_memory_if_empty
from .security import analyze_logs_and_security, seed_security_logs_if_empty

# Initialize DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="VIGILOPS AI - Infrastructure Monitoring & Autonomous Operations API",
    version="1.0.0"
)

# Enable CORS for React Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Seed DB tables on startup
@app.on_event("startup")
def startup_event():
    from .database import SessionLocal
    db = SessionLocal()
    try:
        seed_incident_memory_if_empty(db)
        seed_security_logs_if_empty(db)
    finally:
        db.close()

# Pydantic Schemas
class AnomalyRequest(BaseModel):
    cpu: float
    memory: float
    network: float = 25.0
    latency: float = 15.0
    error_rate: float = 0.05

class FailurePredictRequest(BaseModel):
    cpu: float
    memory: float
    disk: float = 65.0
    latency: float = 20.0
    errors: float = 0.1

class CopilotRequest(BaseModel):
    query: Optional[str] = "Database latency increased"

class SimulateRequest(BaseModel):
    scenario: str # SIMULATE_SERVER_FAILURE, SIMULATE_TRAFFIC_SPIKE, SIMULATE_DATABASE_FAILURE, RESET

class AutoHealRequest(BaseModel):
    service_name: str

class MemorySearchRequest(BaseModel):
    query: str

class MemoryAddRequest(BaseModel):
    title: str
    severity: str
    service: str
    root_cause: str
    resolution: str

# ----------------- REST ENDPOINTS -----------------

@app.get("/")
def read_root():
    return {"platform": "VIGILOPS AI", "status": "ONLINE", "version": "1.0.0"}

@app.get("/metrics")
def get_metrics():
    return get_real_host_metrics()

@app.get("/servers")
def get_servers():
    return get_servers_metrics()

@app.get("/containers")
def get_containers():
    return get_docker_containers()

@app.get("/system-health")
def get_system_health():
    return get_system_health_summary()

# ML Engine Endpoints
@app.post("/ml/anomaly-detect")
def run_anomaly_detection(req: AnomalyRequest):
    return detect_anomaly(req.cpu, req.memory, req.network, req.latency, req.error_rate)

@app.post("/ml/failure-predict")
def run_failure_prediction(req: FailurePredictRequest):
    return predict_failure(req.cpu, req.memory, req.disk, req.latency, req.errors)

@app.get("/ml/capacity-forecast")
def get_capacity_forecast(
    current_storage_gb: Optional[float] = None,
    max_storage_gb: Optional[float] = None,
    daily_growth_gb: Optional[float] = None,
    workload_multiplier: Optional[float] = 1.0
):
    return forecast_capacity(
        current_storage_gb=current_storage_gb,
        max_storage_gb=max_storage_gb,
        daily_growth_gb=daily_growth_gb,
        workload_multiplier=workload_multiplier
    )


# AI Incident Copilot Endpoint
@app.post("/copilot/analyze")
def run_copilot_analysis(req: CopilotRequest):
    servers = get_servers_metrics()
    s1 = servers[0]
    failure_pred = predict_failure(s1["cpu"], s1["memory"], s1["disk"], s1["latency"], s1["error_rate"])
    return analyze_incident_copilot(
        incident_query=req.query,
        server_metrics=servers,
        failure_pred=failure_pred
    )

# Digital Twin Simulation Endpoints
@app.post("/twin/simulate")
def run_digital_twin_simulation(req: SimulateRequest):
    return twin_engine.run_simulation(req.scenario)

# Business Impact Endpoint
@app.get("/impact/analyze")
def get_impact_analysis(failed_node: str = "DATABASE"):
    return calculate_business_impact(failed_node=failed_node)

# Auto Healing Endpoints
@app.post("/auto-heal/execute")
def trigger_auto_healing(req: AutoHealRequest, db: Session = Depends(get_db)):
    return execute_auto_recovery(service_name=req.service_name, db=db)

@app.get("/auto-heal/logs")
def get_auto_healing_logs(db: Session = Depends(get_db)):
    return get_healing_history(db=db)

# AI Memory Endpoints
@app.get("/memory/incidents")
def get_memory_incidents(query: Optional[str] = None, db: Session = Depends(get_db)):
    return search_incident_memory(query=query or "", db=db)

@app.post("/memory/search")
def search_memory(req: MemorySearchRequest, db: Session = Depends(get_db)):
    return search_incident_memory(query=req.query, db=db)

@app.post("/memory/add")
def add_memory(req: MemoryAddRequest, db: Session = Depends(get_db)):
    rec = add_new_incident_memory(req.title, req.severity, req.service, req.root_cause, req.resolution, db)
    return {"status": "SUCCESS", "id": rec.id}

# Security and Log Analysis Endpoint
@app.get("/security/logs")
def get_security_analysis(db: Session = Depends(get_db)):
    return analyze_logs_and_security(db=db)

# ----------------- WEBSOCKET FOR REAL-TIME UPDATES -----------------

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in list(self.active_connections):
            try:
                await connection.send_text(message)
            except Exception:
                self.disconnect(connection)

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            health = get_system_health_summary()
            servers = get_servers_metrics()
            containers = get_docker_containers()
            
            # Predict failure for primary server node
            s1 = servers[0] if servers else {"cpu": 65, "memory": 70, "disk": 50, "latency": 15, "error_rate": 0.05}
            ml_pred = predict_failure(s1["cpu"], s1["memory"], s1.get("disk", 50), s1["latency"], s1.get("error_rate", 0.05))
            
            payload = {
                "type": "METRICS_UPDATE",
                "system_health": health,
                "servers": servers,
                "containers": containers,
                "primary_failure_prediction": ml_pred,
                "timestamp": json.dumps(health.get("timestamp", 0))
            }
            
            await websocket.send_text(json.dumps(payload))
            await asyncio.sleep(2)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception:
        manager.disconnect(websocket)
