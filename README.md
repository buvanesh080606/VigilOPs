# 🛡️ VigilOps AI — Enterprise AIOps & Autonomous Operations Platform

**VigilOps AI** is an enterprise-grade **AIOps (Artificial Intelligence for IT Operations)** platform designed to monitor distributed infrastructure, detect telemetry anomalies using machine learning, predict failure risks, analyze incidents with AI reasoning, calculate real-time business financial exposure, forecast multi-resource capacity limits, simulate topology failures in a Digital Twin environment, and autonomously heal failing services.

---

## ✨ Key Capabilities

- **24/7 Real-Time Telemetry Streaming**: Continuous WebSocket stream (`/ws`) backed by `psutil`, Docker SDK, and Prometheus metrics with graceful host-level fallback.
- **ML Inference Suite**: Isolation Forest anomaly detection, Random Forest failure prediction, and Scikit-Learn Linear Regression 30-day multi-resource capacity forecasting.
- **Business Impact Analysis**: Translates infrastructure degradation into revenue loss risk ($/hr), impacted users, affected microservices, and SLA triage priorities (P1/P2/P3).
- **AI Incident Copilot**: Natural-language SRE assistant providing root-cause diagnosis, business impact summaries, and remediation commands.
- **Digital Twin Topology Simulator**: Interactive failure-injection sandbox (`SIMULATE_DATABASE_FAILURE`, `SIMULATE_TRAFFIC_SPIKE`, `SIMULATE_SERVER_FAILURE`, `RESET`).
- **Autonomous Auto-Healing**: Automated Docker container recovery with full execution audit logs stored in SQLite/PostgreSQL.
- **AI Incident Memory & SIEM Threat Center**: Searchable post-mortem knowledge base and security log threat analysis.

---

## 🏗️ Platform Architecture

```text
                  ┌─────────────────────────────────────────┐
                  │   Infrastructure Host & Docker Nodes    │
                  └────────────────────┬────────────────────┘
                                       │
                  ┌────────────────────▼────────────────────┐
                  │ Prometheus & Node Exporters / cAdvisor  │
                  └────────────────────┬────────────────────┘
                                       │
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                        FastAPI Backend Engine (Python)                      │
│ ┌──────────────────────┬──────────────────────┬───────────────────────────┐ │
│ │ Telemetry Collector  │ ML Inference Engine  │ Digital Twin Topology     │ │
│ │ (psutil / Docker SDK)│ (Isolation Forest /  │ State Machine             │ │
│ │                      │  Random Forest / LR) │                           │ │
│ └──────────────────────┴──────────────────────┴───────────────────────────┘ │
│ ┌──────────────────────┬──────────────────────┬───────────────────────────┐ │
│ │ Business Impact      │ Auto-Healing Agent   │ Incident Copilot & SIEM   │ │
│ │ Calculation Engine   │ (Docker API Restart) │ Audit Logger              │ │
│ └──────────────────────┴──────────────────────┴───────────────────────────┘ │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │ WebSockets & REST APIs
┌──────────────────────────────────────▼──────────────────────────────────────┐
│                    React Terminal Command Center (Frontend)                 │
│ ┌───────────────────┬───────────────────┬───────────────────┬─────────────┐ │
│ │ Main Dashboard    │ Live Monitoring   │ ML Engine         │ Copilot     │ │
│ ├───────────────────┼───────────────────┼───────────────────┼─────────────┤ │
│ │ Digital Twin      │ Impact Analysis   │ Capacity Forecast │ Auto-Heal   │ │
│ ├───────────────────┼───────────────────┼───────────────────┼─────────────┤ │
│ │ Incident Memory   │ SIEM Security     │ Retro Terminal UI │ Dark Mode   │ │
│ └───────────────────┴───────────────────┴───────────────────┴─────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Python 3.10+, FastAPI, Uvicorn, SQLAlchemy, WebSockets, `psutil`, Docker SDK |
| **Machine Learning** | Scikit-Learn (Isolation Forest, Random Forest, Linear Regression), NumPy, Pandas, XGBoost |
| **Frontend** | React 19, Vite 8, Tailwind CSS 4, Recharts, Lucide React, Axios |
| **Database & Cache** | SQLite (local default), PostgreSQL 15 & Redis 7 (Docker Compose) |
| **Monitoring & Infra** | Prometheus, cAdvisor, Docker & Docker Compose |

---

## 📁 Project Structure

```text
VigilOPs/
├── backend/
│   ├── app/
│   │   ├── main.py            # FastAPI REST & WebSocket entrypoint
│   │   ├── metrics.py         # Host/cluster/Docker telemetry collector
│   │   ├── ml_engine.py       # Anomaly detection, failure prediction & forecasting
│   │   ├── impact.py          # Business impact & revenue risk engine
│   │   ├── copilot.py         # AI Incident Copilot SRE analyzer
│   │   ├── twin.py            # Digital Twin failure simulation engine
│   │   ├── auto_healing.py    # Autonomous container recovery agent
│   │   ├── memory.py          # Incident knowledge base & search
│   │   ├── security.py        # SIEM log & threat analysis
│   │   ├── database.py        # SQLAlchemy DB configuration (SQLite / PostgreSQL)
│   │   ├── models.py          # ORM models
│   │   └── services.json      # Service dependency & SLA metadata
│   ├── Dockerfile
│   ├── requirements.txt
│   └── start.py
├── frontend/
│   ├── src/
│   │   ├── components/        # Navbar & Sidebar navigation
│   │   ├── pages/             # 10 AIOps dashboard modules
│   │   ├── services/api.js    # Axios HTTP client & WebSocket hook
│   │   └── App.jsx
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.js
├── ml_models/
│   ├── train_models.py        # Script to train & regenerate ML pickle models
│   ├── anomaly_model.pkl
│   ├── failure_model.pkl
│   └── capacity_model.pkl
├── database/
│   └── init.sql               # PostgreSQL initialization schema
├── monitoring/
│   ├── prometheus.yml         # Prometheus scrape configuration
│   └── alerts.yml             # Prometheus alerting rules
└── docker-compose.yml         # Full-stack multi-container orchestration
```

---

## 🛠️ System Requirements

- **Operating System**: Linux (Ubuntu 20.04+), macOS, or Windows 10/11
- **Python**: v3.10 or higher
- **Node.js**: v18.0.0 or higher (with `npm`)
- **Docker**: Docker Engine 20.10+ & Docker Compose (optional, for containerized deployment)

---

## 🚀 Quick Start & Deployment Guide

### Option 1: Full Stack Deployment (Docker Compose)

Deploy the complete VigilOps AI stack—including FastAPI Backend, React Frontend, PostgreSQL Database, Redis Cache, Prometheus Monitoring, and cAdvisor—with a single command:

```bash
# Clone the repository
git clone https://github.com/buvanesh080606/VigilOPs.git
cd VigilOPs

# Build and start all services in detached mode
docker-compose up -d --build
```

#### Service Port Allocation Table

| Service Name | URL / Port | Description |
| :--- | :--- | :--- |
| **VigilOps Frontend** | `http://localhost:3000` | React Retro-Terminal Command Center |
| **VigilOps Backend API** | `http://localhost:8000` | FastAPI REST & WebSocket Endpoints |
| **API Docs (Swagger)** | `http://localhost:8000/docs` | Interactive OpenAPI documentation |
| **Prometheus Monitor** | `http://localhost:9090` | Time-series metrics engine |
| **cAdvisor** | `http://localhost:8080` | Container resource telemetry exporter |
| **PostgreSQL DB** | `localhost:5432` | Incident memory & auto-heal audit store |
| **Redis Cache** | `localhost:6379` | High-speed telemetry cache |

---

### Option 2: Local Development Setup (Python + Node.js)

> **Note:** In local mode, VigilOps automatically initializes a local SQLite database (`database/vigilops.db`) and seeds initial incident memory and security logs on startup. Override with the `DATABASE_URL` environment variable to connect to PostgreSQL.

#### 1. Start the Backend (Python FastAPI)
```bash
git clone https://github.com/buvanesh080606/VigilOPs.git
cd VigilOPs/backend

python -m venv venv
# Windows (PowerShell): .\venv\Scripts\Activate.ps1
# Linux / macOS:        source venv/bin/activate

pip install -r requirements.txt
python start.py
```

#### 2. Start the Frontend (React + Vite)
```bash
cd VigilOPs/frontend
npm install
npm run dev
```

Open **`http://localhost:3000`** in your browser.

#### 3. (Optional) Retrain the ML Models
Pre-trained models are included in `ml_models/`. To retrain and regenerate them:
```bash
python ml_models/train_models.py
```

---

### Option 3: Build & Publish the Backend Container to Docker Hub

Build from the repository root so the Dockerfile can access `backend/`, `ml_models/`, and `database/`:

```bash
docker login
docker build -f ./backend/Dockerfile -t yourusername/vigilops-agent:latest .
docker push yourusername/vigilops-agent:latest
```

Run anywhere:
```bash
docker run -d -p 8000:8000 --name vigilops-agent yourusername/vigilops-agent:latest
```

---

## 📖 Dashboard Modules Guide

1. **📊 Main Dashboard (`System Overview`)** — Continuous real-time CPU/Memory telemetry charts, cluster health KPIs, failure predictions, and live node status cards.
2. **📡 Live Infrastructure Monitoring (`Live Telemetry`)** — Per-node metrics (CPU, Memory, Network, Latency, Error Rate) for `SERVER-01`, `SERVER-02`, `DATABASE`, `REDIS-CACHE`, and `API-GATEWAY`, plus live Docker container inventory.
3. **🤖 Machine Learning Engine (`Inference Suite`)** — Isolation Forest outlier detection and Random Forest failure probability scoring with contributing factor weights.
4. **🔮 Capacity Forecasting (`Forecasting`)** — 30-day Scikit-Learn linear regression forecasts for Storage, RAM, Bandwidth, and CPU exhaustion with an interactive `0.5x–3.0x` What-If workload simulator.
5. **📈 Business Impact Analysis (`Impact Analysis`)** — Maps node failures to affected microservices, SLA requirements, impacted user counts, hourly revenue exposure, and prioritized triage plans.
6. **💬 AI Incident Copilot (`SRE Assistant`)** — Natural-language incident analysis returning root cause diagnosis, business impact, and shell remediation commands.
7. **🧪 Digital Twin Simulation (`Topology Simulator`)** — Live topology map (`USER INGRESS → API GATEWAY → APPLICATION CLUSTER → POSTGRES DATABASE`) with one-click failure simulation modes.
8. **🛠️ Autonomous Auto-Healing (`Self-Healing Agent`)** — Triggers container recovery via Docker API and persists execution audit logs.
9. **🧠 AI Incident Memory (`Knowledge Base`)** — Searchable historical post-mortems with the ability to log new root causes and resolutions.
10. **🛡️ Security & Log Analysis (`SIEM Threat Center`)** — Live security log analysis detecting brute-force attempts, SQL injection patterns, and unauthorized port scans.

---

## 📡 REST & WebSocket API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | System online check & version info |
| `GET` | `/metrics` | Real host CPU, RAM, Disk & Network IO |
| `GET` | `/servers` | Metrics for all cluster nodes |
| `GET` | `/containers` | Docker container inventory & status |
| `GET` | `/system-health` | Aggregated cluster health summary |
| `POST` | `/ml/anomaly-detect` | Run Isolation Forest anomaly check |
| `POST` | `/ml/failure-predict` | Run Random Forest failure prediction |
| `GET` | `/ml/capacity-forecast` | Multi-resource linear regression forecast |
| `GET` | `/impact/analyze` | Business impact & revenue risk analysis |
| `POST` | `/copilot/analyze` | AI Incident Copilot SRE analysis |
| `POST` | `/twin/simulate` | Trigger Digital Twin failure mode |
| `POST` | `/auto-heal/execute` | Trigger service auto-recovery |
| `GET` | `/auto-heal/logs` | Retrieve auto-healing execution audit history |
| `GET` | `/memory/incidents` | List or filter stored incident post-mortems |
| `POST` | `/memory/search` | Search historical incidents by query |
| `POST` | `/memory/add` | Add a new incident resolution record |
| `GET` | `/security/logs` | Analyze SIEM security logs & threats |
| `WS` | `/ws` | Real-time WebSocket telemetry stream (2s interval) |

---

## 🛠️ Troubleshooting & FAQs

### Q1: Prometheus is offline or unreachable. Will VigilOps AI crash?
**No.** VigilOps AI includes a built-in fallback metrics engine using Python `psutil`. If Prometheus is unreachable on port `9090`, it seamlessly falls back to host metrics.

### Q2: Docker auto-healing fails to restart containers on Linux.
Ensure the user running FastAPI has permissions to access the Docker daemon socket (`/var/run/docker.sock`):
```bash
sudo usermod -aG docker $USER
```

### Q3: How do I change the backend port?
Edit `backend/start.py` to change the `port` argument passed to `uvicorn.run(...)`, and update `API_BASE_URL` / `WS_BASE_URL` in `frontend/src/services/api.js` accordingly.

---

## 📄 License

Distributed under the **MIT License**.
