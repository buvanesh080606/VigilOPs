from typing import Dict, Any, List
from .metrics import set_server_override

class DigitalTwinEngine:
    def __init__(self):
        self.nodes = {
            "USER": {"name": "End Users / Clients", "type": "Traffic Source", "status": "healthy", "load_rps": 1250, "cpu": 15.0, "memory": 20.0},
            "LOAD_BALANCER": {"name": "Nginx Ingress LB", "type": "Load Balancer", "status": "healthy", "load_rps": 1250, "cpu": 28.0, "memory": 35.0},
            "SERVER_01": {"name": "SERVER-01 (Primary App)", "type": "Compute Node", "status": "healthy", "load_rps": 625, "cpu": 65.0, "memory": 72.0},
            "SERVER_02": {"name": "SERVER-02 (Secondary App)", "type": "Compute Node", "status": "healthy", "load_rps": 625, "cpu": 48.0, "memory": 58.0},
            "DATABASE": {"name": "PostgreSQL DB", "type": "Database Cluster", "status": "healthy", "latency_ms": 18.5, "cpu": 32.0, "memory": 64.0}
        }
        self.active_scenario = "NORMAL_OPERATIONS"

    # pyrefly: ignore [invalid-syntax]
    def get_topology(self) -> List[Dict[str, Any]]:
        return list(self.nodes.values())

    def run_simulation(self, scenario: str) -> Dict[str, Any]:
        self.active_scenario = scenario
        
        if scenario == "SIMULATE_SERVER_FAILURE":
            # Server-01 fails completely -> 100% traffic rerouted to Server-02
            set_server_override("SERVER-01", status="critical", cpu_boost=35.0, latency_boost=150.0)
            set_server_override("SERVER-02", status="warning", cpu_boost=44.0, latency_boost=45.0)
            set_server_override("DATABASE", status="healthy", cpu_boost=10.0, latency_boost=12.0)

            prediction = {
                "scenario": "SERVER-01 Failure",
                "traffic_redistribution": "100% of ingress API traffic automatically rerouted to SERVER-02",
                "new_resource_usage": "SERVER-02 CPU expected to reach 92.4% under full failover load",
                "failure_risk": "HIGH",
                "failure_probability_percent": "87%",
                "expected_cpu_server_02": 92.4,
                "expected_latency_ms": 142.0,
                "ai_mitigation_plan": "Autonomous Auto-Healing initiated: Spin up container replica SERVER-03 & expand LB pool."
            }

        elif scenario == "SIMULATE_TRAFFIC_SPIKE":
            # Traffic 3x increase across cluster
            set_server_override("SERVER-01", status="warning", cpu_boost=28.0, latency_boost=35.0)
            set_server_override("SERVER-02", status="warning", cpu_boost=38.0, latency_boost=40.0)
            set_server_override("DATABASE", status="warning", cpu_boost=45.0, latency_boost=85.0)

            prediction = {
                "scenario": "Traffic Spike (+300% Ingress)",
                "traffic_redistribution": "Load Balancer distributing 3,750 req/sec equally (1,875 rps per node)",
                "new_resource_usage": "Database CPU spikes to 88.5%, Connection pool utilization at 94%",
                "failure_risk": "HIGH",
                "failure_probability_percent": "79%",
                "expected_cpu_server_02": 89.2,
                "expected_latency_ms": 195.0,
                "ai_mitigation_plan": "Enable rate-limiting middleware, scale Redis cache layer, allocate +4 database worker threads."
            }

        elif scenario == "SIMULATE_DATABASE_FAILURE":
            # Database lock up
            set_server_override("DATABASE", status="critical", cpu_boost=63.0, latency_boost=220.0)
            set_server_override("SERVER-01", status="warning", cpu_boost=15.0, latency_boost=180.0)
            set_server_override("SERVER-02", status="warning", cpu_boost=15.0, latency_boost=180.0)

            prediction = {
                "scenario": "Database Cluster Lockup / Failure",
                "traffic_redistribution": "API Gateway buffering requests in Redis queue to prevent catastrophic dropouts",
                "new_resource_usage": "Database connection pool exhausted (100% capacity). Query latency 340ms.",
                "failure_risk": "CRITICAL",
                "failure_probability_percent": "94%",
                "expected_cpu_server_02": 78.5,
                "expected_latency_ms": 340.0,
                "ai_mitigation_plan": "Execute database failover to Read-Replica 02 and restart primary DB container instance."
            }

        else: # RESET / NORMAL
            set_server_override("SERVER-01", status=None, cpu_boost=0.0, latency_boost=0.0)
            set_server_override("SERVER-02", status=None, cpu_boost=0.0, latency_boost=0.0)
            set_server_override("DATABASE", status=None, cpu_boost=0.0, latency_boost=0.0)

            prediction = {
                "scenario": "Normal Operations Restored",
                "traffic_redistribution": "Balanced 50/50 distribution across SERVER-01 and SERVER-02",
                "new_resource_usage": "All node CPU usages back to baseline (45-65%)",
                "failure_risk": "LOW",
                "failure_probability_percent": "4%",
                "expected_cpu_server_02": 48.0,
                "expected_latency_ms": 15.0,
                "ai_mitigation_plan": "Digital twin baseline active. Continual state synchronization."
            }

        return prediction

twin_engine = DigitalTwinEngine()
