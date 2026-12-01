import os
import json
from typing import Dict, Any, List
from .metrics import get_servers_metrics

# Comprehensive microservice dependency mapping per cluster component
DEPENDENCIES_MAP = {
    "DATABASE": [
        {"name": "Payment Gateway API", "criticality": "P1 - CRITICAL", "base_users": 42000, "base_rev_hr": 24500, "sla": "15m RTO / 99.99%"},
        {"name": "User Authentication Portal", "criticality": "P1 - CRITICAL", "base_users": 85000, "base_rev_hr": 18000, "sla": "15m RTO / 99.99%"},
        {"name": "Order Management System", "criticality": "P2 - HIGH", "base_users": 18500, "base_rev_hr": 12200, "sla": "30m RTO / 99.9%"},
        {"name": "Analytics & Reporting", "criticality": "P3 - MEDIUM", "base_users": 3200, "base_rev_hr": 800, "sla": "2h RTO / 99.0%"}
    ],
    "SERVER-01": [
        {"name": "Payment Gateway API Ingress", "criticality": "P1 - CRITICAL", "base_users": 21000, "base_rev_hr": 12250, "sla": "15m RTO / 99.99%"},
        {"name": "Inventory Microservice", "criticality": "P2 - HIGH", "base_users": 9500, "base_rev_hr": 4800, "sla": "30m RTO / 99.9%"},
        {"name": "Customer Support Dashboard", "criticality": "P3 - MEDIUM", "base_users": 1400, "base_rev_hr": 400, "sla": "2h RTO / 99.0%"}
    ],
    "SERVER-02": [
        {"name": "User Authentication Portal", "criticality": "P1 - CRITICAL", "base_users": 42500, "base_rev_hr": 9000, "sla": "15m RTO / 99.99%"},
        {"name": "Mobile API Endpoint", "criticality": "P2 - HIGH", "base_users": 34000, "base_rev_hr": 6500, "sla": "30m RTO / 99.9%"},
        {"name": "Notification Engine", "criticality": "P3 - MEDIUM", "base_users": 12000, "base_rev_hr": 1500, "sla": "2h RTO / 99.0%"}
    ],
    "REDIS-CACHE": [
        {"name": "Session Store", "criticality": "P1 - CRITICAL", "base_users": 65000, "base_rev_hr": 14000, "sla": "15m RTO / 99.99%"},
        {"name": "Product Catalog Cache", "criticality": "P2 - HIGH", "base_users": 28000, "base_rev_hr": 5200, "sla": "30m RTO / 99.9%"}
    ],
    "API-GATEWAY": [
        {"name": "Public API Ingress", "criticality": "P1 - CRITICAL", "base_users": 120000, "base_rev_hr": 35000, "sla": "15m RTO / 99.99%"},
        {"name": "Partner Webhook Service", "criticality": "P2 - HIGH", "base_users": 15000, "base_rev_hr": 8500, "sla": "30m RTO / 99.9%"}
    ]
}

def calculate_node_degradation(server_data: Dict[str, Any]) -> float:
    """Calculates live degradation factor (0.0 to 1.0) from real server telemetry."""
    status = server_data.get("status", "healthy")
    cpu = server_data.get("cpu", 50.0)
    latency = server_data.get("latency", 15.0)
    error_rate = server_data.get("error_rate", 0.01)

    if status == "critical" or error_rate > 5.0 or cpu > 90.0:
        return 1.0
    elif status == "warning" or error_rate > 1.0 or cpu > 75.0 or latency > 100:
        return min(0.9, 0.35 + (cpu / 200.0) + (latency / 300.0))
    else:
        return min(0.3, max(0.05, (error_rate * 5.0) + (latency / 400.0)))

def calculate_business_impact(failed_node: str = "ALL") -> Dict[str, Any]:
    servers = get_servers_metrics()
    
    # If OVERVIEW or ALL selected, aggregate across all nodes
    if failed_node.upper() in ["ALL", "OVERVIEW", "CLUSTER"]:
        all_impacted_services = []
        total_cluster_rev_risk = 0.0
        total_cluster_users = 0
        triage_recommendations = []
        node_summaries = []

        for s in servers:
            node_name = s["server"].upper()
            deg_factor = calculate_node_degradation(s)
            services = DEPENDENCIES_MAP.get(node_name, [])
            
            node_rev_risk = 0.0
            node_users = 0

            for srv in services:
                cur_users = int(srv["base_users"] * (0.8 + (deg_factor * 0.4)))
                cur_rev = round(srv["base_rev_hr"] * deg_factor, 2)
                node_rev_risk += cur_rev
                node_users += cur_users
                
                service_entry = {
                    "root_node": node_name,
                    "name": srv["name"],
                    "criticality": srv["criticality"],
                    "users_affected": cur_users,
                    "revenue_risk_hr": f"${cur_rev:,.2f}",
                    "raw_rev": cur_rev,
                    "sla": srv.get("sla", "30m RTO"),
                    "node_status": s["status"]
                }
                all_impacted_services.append(service_entry)

            total_cluster_rev_risk += node_rev_risk
            total_cluster_users += node_users
            
            node_summaries.append({
                "node": node_name,
                "status": s["status"],
                "cpu": s["cpu"],
                "latency": s["latency"],
                "degradation_pct": round(deg_factor * 100, 1),
                "revenue_risk_hr": node_rev_risk
            })

            if deg_factor >= 0.3 or s["status"] != "healthy":
                triage_recommendations.append({
                    "priority": "P1 - CRITICAL" if (deg_factor >= 0.7 or s["status"] == "critical") else "P2 - HIGH",
                    "node": node_name,
                    "rev_loss": node_rev_risk,
                    "reason": f"High revenue exposure (${node_rev_risk:,.2f}/hr) due to {s['status']} status on {node_name} (CPU: {s['cpu']}%, Latency: {s['latency']}ms)",
                    "action": f"Resolve P1 incidents on {node_name} immediately to halt ${node_rev_risk:,.2f}/hr financial loss before addressing lower-tier warnings."
                })

        # Sort triage recommendations by revenue loss descending so P1 financial risks are prioritized
        triage_recommendations.sort(key=lambda x: x["rev_loss"], reverse=True)

        if not triage_recommendations:
            triage_recommendations.append({
                "priority": "P3 - NOMINAL",
                "node": "ALL NODES",
                "rev_loss": 0.0,
                "reason": "All cluster services running within normal baseline SLA targets.",
                "action": "Maintain routine monitoring. No immediate revenue exposure detected."
            })

        max_deg = max([calculate_node_degradation(s) for s in servers]) if servers else 0.1
        if max_deg >= 0.7:
            priority = "P1 - CRITICAL IMPAIRMENT"
            sla = "15 Minute RTO (Severe Business Exposure)"
        elif max_deg >= 0.3:
            priority = "P2 - MAJOR DEGRADATION"
            sla = "30 Minute RTO (Moderate Impact)"
        else:
            priority = "P3 - MINOR / HEALTHY"
            sla = "2 Hour RTO (Nominal Exposure)"

        return {
            "mode": "CLUSTER_OVERVIEW",
            "root_component": "ALL CLUSTER NODES",
            "node_telemetry": {
                "status": "warning" if max_deg >= 0.3 else "healthy",
                "cpu": round(sum(s["cpu"] for s in servers) / len(servers), 1) if servers else 40.0,
                "latency": round(sum(s["latency"] for s in servers) / len(servers), 1) if servers else 15.0,
                "error_rate": round(max(s["error_rate"] for s in servers), 2) if servers else 0.01,
                "degradation_pct": round(max_deg * 100, 1)
            },
            "priority_level": priority,
            "sla_target": sla,
            "total_affected_services": len(all_impacted_services),
            "total_affected_users": total_cluster_users,
            "total_affected_users_formatted": f"{total_cluster_users:,}",
            "estimated_financial_impact": f"${total_cluster_rev_risk:,.2f} / hr",
            "raw_financial_impact_hr": total_cluster_rev_risk,
            "impacted_services": all_impacted_services,
            "triage_recommendations": triage_recommendations,
            "node_summaries": node_summaries
        }

    # Single node evaluation
    target_metric = next((s for s in servers if s["server"].upper() == failed_node.upper()), None)
    if not target_metric:
        target_metric = servers[0] if servers else {"server": failed_node, "status": "healthy", "cpu": 50.0, "latency": 15.0, "error_rate": 0.01}

    status = target_metric.get("status", "healthy")
    cpu = target_metric.get("cpu", 50.0)
    latency = target_metric.get("latency", 15.0)
    error_rate = target_metric.get("error_rate", 0.01)

    degradation_factor = calculate_node_degradation(target_metric)

    impacted_raw = DEPENDENCIES_MAP.get(failed_node.upper(), DEPENDENCIES_MAP["DATABASE"])
    
    impacted_services = []
    total_revenue_risk = 0.0
    total_users_affected = 0

    for s in impacted_raw:
        cur_users = int(s["base_users"] * (0.8 + (degradation_factor * 0.4)))
        cur_rev = round(s["base_rev_hr"] * degradation_factor, 2)
        total_revenue_risk += cur_rev
        total_users_affected += cur_users
        impacted_services.append({
            "root_node": failed_node.upper(),
            "name": s["name"],
            "criticality": s["criticality"],
            "users_affected": cur_users,
            "revenue_risk_hr": f"${cur_rev:,.2f}",
            "raw_rev": cur_rev,
            "sla": s.get("sla", "30m RTO"),
            "node_status": status
        })

    if degradation_factor >= 0.7:
        priority = "P1 - CRITICAL IMPAIRMENT"
        sla = "15 Minute RTO"
    elif degradation_factor >= 0.3:
        priority = "P2 - MAJOR DEGRADATION"
        sla = "30 Minute RTO"
    else:
        priority = "P3 - MINOR IMPACT"
        sla = "2 Hour RTO"

    triage_recs = [
        {
            "priority": priority.split(" ")[0],
            "node": failed_node.upper(),
            "rev_loss": total_revenue_risk,
            "reason": f"Financial risk of ${total_revenue_risk:,.2f}/hr on {failed_node.upper()} with telemetry degradation at {round(degradation_factor*100, 1)}%.",
            "action": f"Prioritize incident triage for P1/P2 failures on {failed_node.upper()} causing active financial exposure before handling low-priority alerts."
        }
    ]

    return {
        "mode": "SINGLE_NODE",
        "root_component": failed_node.upper(),
        "node_telemetry": {
            "status": status,
            "cpu": cpu,
            "latency": latency,
            "error_rate": error_rate,
            "degradation_pct": round(degradation_factor * 100, 1)
        },
        "priority_level": priority,
        "sla_target": sla,
        "total_affected_services": len(impacted_services),
        "total_affected_users": total_users_affected,
        "total_affected_users_formatted": f"{total_users_affected:,}",
        "estimated_financial_impact": f"${total_revenue_risk:,.2f} / hr",
        "raw_financial_impact_hr": total_revenue_risk,
        "impacted_services": impacted_services,
        "triage_recommendations": triage_recs
    }
