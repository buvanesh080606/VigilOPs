import psutil
import requests
import random
import time
from typing import Dict, List, Any

# Docker python library
try:
    import docker
    docker_client = docker.from_env()
except Exception:
    docker_client = None

import os

PROMETHEUS_URL = os.getenv("PROMETHEUS_URL", "http://localhost:9090")

# Simulation state overlay for server events or failure triggers
server_overrides = {
    "SERVER-01": {"status_override": None, "cpu_boost": 0.0, "latency_boost": 0.0},
    "SERVER-02": {"status_override": None, "cpu_boost": 0.0, "latency_boost": 0.0},
    "DATABASE": {"status_override": None, "cpu_boost": 0.0, "latency_boost": 0.0},
    "REDIS-CACHE": {"status_override": None, "cpu_boost": 0.0, "latency_boost": 0.0},
    "API-GATEWAY": {"status_override": None, "cpu_boost": 0.0, "latency_boost": 0.0},
}

def set_server_override(server_name: str, status: str = None, cpu_boost: float = 0.0, latency_boost: float = 0.0):
    if server_name in server_overrides:
        server_overrides[server_name]["status_override"] = status
        server_overrides[server_name]["cpu_boost"] = cpu_boost
        server_overrides[server_name]["latency_boost"] = latency_boost

_prom_disabled_until = 0

def query_prometheus(query: str) -> float:
    global _prom_disabled_until
    current_t = time.time()
    if current_t < _prom_disabled_until:
        return None
    try:
        res = requests.get(f"{PROMETHEUS_URL}/api/v1/query", params={"query": query}, timeout=0.1)
        if res.status_code == 200:
            data = res.json()
            results = data.get("data", {}).get("result", [])
            if results:
                return float(results[0]["value"][1])
    except Exception:
        _prom_disabled_until = current_t + 10.0  # Bypass checking Prometheus for 10 seconds if offline
    return None

def get_real_host_metrics() -> Dict[str, Any]:
    # Collect real host CPU, Memory, Disk, Network
    cpu = psutil.cpu_percent(interval=0.1)
    mem = psutil.virtual_memory().percent
    disk = psutil.disk_usage("/").percent if hasattr(psutil, "disk_usage") else 55.0
    net_io = psutil.net_io_counters()
    
    return {
        "cpu": cpu,
        "memory": mem,
        "disk": disk,
        "bytes_sent": net_io.bytes_sent,
        "bytes_recv": net_io.bytes_recv
    }

def get_docker_containers() -> List[Dict[str, Any]]:
    containers = []
    if docker_client:
        try:
            for c in docker_client.containers.list(all=True):
                stats = {}
                try:
                    stats = c.stats(stream=False)
                except Exception:
                    pass
                
                status = "healthy" if c.status == "running" else "critical"
                containers.append({
                    "id": c.short_id,
                    "name": c.name,
                    "image": c.image.tags[0] if c.image.tags else "custom:latest",
                    "status": status,
                    "state": c.status,
                    "created": c.attrs.get("Created", "")
                })
            return containers
        except Exception:
            pass
            
    # Default active containers mapping for cluster components
    return [
        {
            "id": "c101a9f",
            "name": "vigil-fastapi-backend",
            "image": "vigilops/backend:v1.4",
            "status": "healthy",
            "state": "running",
            "created": "2026-07-28 10:00:00"
        },
        {
            "id": "c102b8e",
            "name": "vigil-postgres-db",
            "image": "postgres:15-alpine",
            "status": server_overrides["DATABASE"]["status_override"] or "healthy",
            "state": "exited" if server_overrides["DATABASE"]["status_override"] == "critical" else "running",
            "created": "2026-07-28 10:00:00"
        },
        {
            "id": "c103c7d",
            "name": "vigil-prometheus-monitor",
            "image": "prom/prometheus:latest",
            "status": "healthy",
            "state": "running",
            "created": "2026-07-28 10:00:00"
        },
        {
            "id": "c104d6c",
            "name": "vigil-redis-cache",
            "image": "redis:7-alpine",
            "status": "healthy",
            "state": "running",
            "created": "2026-07-28 10:00:00"
        },
        {
            "id": "c105e5b",
            "name": "vigil-cadvisor",
            "image": "gcr.io/cadvisor/cadvisor:latest",
            "status": "healthy",
            "state": "running",
            "created": "2026-07-28 10:00:00"
        }
    ]

def get_servers_metrics() -> List[Dict[str, Any]]:
    host = get_real_host_metrics()
    
    # Check if Prometheus is returning real metrics
    prom_cpu = query_prometheus("100 - (avg by (instance) (irate(node_cpu_seconds_total{mode='idle'}[5m])) * 100)")
    prom_mem = query_prometheus("100 * (1 - (node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes))")

    base_cpu_s1 = prom_cpu if prom_cpu is not None else host["cpu"]
    base_mem_s1 = prom_mem if prom_mem is not None else host["memory"]

    # Calculate node metric variations with overrides
    s1_override = server_overrides["SERVER-01"]
    s1_cpu = min(99.9, max(5.0, base_cpu_s1 + s1_override["cpu_boost"] + random.uniform(-2, 2)))
    s1_mem = min(99.9, max(10.0, base_mem_s1 + random.uniform(-1, 1)))
    s1_status = s1_override["status_override"] or ("critical" if s1_cpu > 90 else ("warning" if s1_cpu > 75 else "healthy"))

    s2_override = server_overrides["SERVER-02"]
    s2_cpu = min(99.9, max(5.0, 48.0 + s2_override["cpu_boost"] + random.uniform(-4, 4)))
    s2_mem = min(99.9, max(10.0, 58.0 + random.uniform(-2, 2)))
    s2_status = s2_override["status_override"] or ("critical" if s2_cpu > 90 else ("warning" if s2_cpu > 75 else "healthy"))

    db_override = server_overrides["DATABASE"]
    db_status = db_override["status_override"] or "healthy"
    db_cpu = 95.0 if db_status == "critical" else min(99.9, max(5.0, 32.0 + db_override["cpu_boost"] + random.uniform(-3, 3)))
    db_mem = 92.0 if db_status == "critical" else min(99.9, max(10.0, 64.0 + random.uniform(-1, 1)))
    db_lat = 240.0 if db_status == "critical" else max(4.0, 18.5 + db_override["latency_boost"] + random.uniform(-2, 3))

    redis_cpu = min(99.9, max(5.0, 18.0 + random.uniform(-2, 2)))
    redis_mem = min(99.9, max(10.0, 41.0 + random.uniform(-1, 1)))

    gw_cpu = min(99.9, max(5.0, 35.0 + random.uniform(-3, 3)))
    gw_mem = min(99.9, max(10.0, 45.0 + random.uniform(-2, 2)))

    return [
        {
            "server": "SERVER-01",
            "type": "Application Node",
            "cpu": round(s1_cpu, 1),
            "memory": round(s1_mem, 1),
            "disk": round(host["disk"], 1),
            "network": round(45.0 + random.uniform(-5, 5), 1),
            "latency": round(12.4 + s1_override["latency_boost"] + random.uniform(-1, 1), 1),
            "error_rate": round(0.02 if s1_status == "healthy" else 4.8, 2),
            "status": s1_status
        },
        {
            "server": "SERVER-02",
            "type": "Application Node",
            "cpu": round(s2_cpu, 1),
            "memory": round(s2_mem, 1),
            "disk": round(42.5, 1),
            "network": round(38.0 + random.uniform(-4, 4), 1),
            "latency": round(15.1 + s2_override["latency_boost"] + random.uniform(-1, 1), 1),
            "error_rate": round(0.05 if s2_status == "healthy" else (1.2 if s2_status == "warning" else 8.5), 2),
            "status": s2_status
        },
        {
            "server": "DATABASE",
            "type": "PostgreSQL Primary",
            "cpu": round(db_cpu, 1),
            "memory": round(db_mem, 1),
            "disk": round(76.2, 1),
            "network": round(62.0 + random.uniform(-6, 6), 1),
            "latency": round(db_lat, 1),
            "error_rate": round(0.01 if db_status == "healthy" else 14.5, 2),
            "status": db_status
        },
        {
            "server": "REDIS-CACHE",
            "type": "In-Memory Store",
            "cpu": round(redis_cpu, 1),
            "memory": round(redis_mem, 1),
            "disk": round(18.0, 1),
            "network": round(78.0 + random.uniform(-5, 5), 1),
            "latency": round(1.8 + random.uniform(-0.3, 0.3), 1),
            "error_rate": 0.0,
            "status": "healthy"
        },
        {
            "server": "API-GATEWAY",
            "type": "Ingress Controller",
            "cpu": round(gw_cpu, 1),
            "memory": round(gw_mem, 1),
            "disk": round(30.0, 1),
            "network": round(120.0 + random.uniform(-10, 10), 1),
            "latency": round(8.2 + random.uniform(-0.8, 0.8), 1),
            "error_rate": round(0.03, 2),
            "status": "healthy"
        }
    ]

def get_system_health_summary() -> Dict[str, Any]:
    servers = get_servers_metrics()
    containers = get_docker_containers()
    
    total_nodes = len(servers)
    healthy_nodes = sum(1 for s in servers if s["status"] == "healthy")
    health_percentage = round((healthy_nodes / total_nodes) * 100, 1)
    
    status_str = "Operational" if health_percentage >= 95 else ("Degraded" if health_percentage >= 70 else "Critical")
    
    # Active incidents count
    critical_count = sum(1 for s in servers if s["status"] == "critical")
    warning_count = sum(1 for s in servers if s["status"] == "warning")
    active_incidents = critical_count + warning_count

    avg_cpu = round(sum(s["cpu"] for s in servers) / total_nodes, 1)
    avg_mem = round(sum(s["memory"] for s in servers) / total_nodes, 1)
    avg_latency = round(sum(s["latency"] for s in servers) / total_nodes, 1)

    return {
        "infrastructure_health": f"{health_percentage}%",
        "health_percentage": health_percentage,
        "operational_status": status_str,
        "active_incidents": active_incidents,
        "critical_alerts": critical_count,
        "warning_alerts": warning_count,
        "avg_cpu": avg_cpu,
        "avg_memory": avg_mem,
        "avg_latency_ms": avg_latency,
        "total_containers": len(containers),
        "healthy_containers": sum(1 for c in containers if c["status"] == "healthy"),
        "timestamp": time.time()
    }
