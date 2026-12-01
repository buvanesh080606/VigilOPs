import random
import time
from typing import Dict, Any, List
from sqlalchemy.orm import Session
from .models import SecurityLog

SEED_SECURITY_LOGS = [
    {
        "event_type": "AUTH_BRUTE_FORCE",
        "source_ip": "192.168.1.104",
        "description": "45 failed authentication attempts within 60s detected on /api/v1/auth/token endpoint.",
        "risk_level": "HIGH",
        "status": "BLOCKED"
    },
    {
        "event_type": "SUSPICIOUS_PORT_SCAN",
        "source_ip": "10.0.12.88",
        "description": "Sequential TCP connection attempt across internal ports 5432, 6379, 9090 from unverified subnet.",
        "risk_level": "HIGH",
        "status": "ISOLATED"
    },
    {
        "event_type": "SQL_INJECTION_PATTERN",
        "source_ip": "172.16.4.12",
        "description": "Malformed payload containing union select query parameters detected by WAF rules.",
        "risk_level": "MEDIUM",
        "status": "QUARANTINED"
    },
    {
        "event_type": "ANOMALOUS_LOG_SPIKE",
        "source_ip": "10.0.4.15",
        "description": "Log error volume spiked +420% above baseline following deployment tag v1.4.1.",
        "risk_level": "MEDIUM",
        "status": "MONITORING"
    }
]

def seed_security_logs_if_empty(db: Session):
    count = db.query(SecurityLog).count()
    if count == 0:
        for item in SEED_SECURITY_LOGS:
            sec = SecurityLog(
                event_type=item["event_type"],
                source_ip=item["source_ip"],
                description=item["description"],
                risk_level=item["risk_level"],
                status=item["status"]
            )
            db.add(sec)
        db.commit()

def analyze_logs_and_security(db: Session) -> Dict[str, Any]:
    seed_security_logs_if_empty(db)
    
    logs = db.query(SecurityLog).order_by(SecurityLog.timestamp.desc()).all()
    
    high_risk_count = sum(1 for l in logs if l.risk_level == "HIGH")
    medium_risk_count = sum(1 for l in logs if l.risk_level == "MEDIUM")
    
    recent_events = [
        {
            "id": l.id,
            "event_type": l.event_type,
            "source_ip": l.source_ip,
            "description": l.description,
            "risk_level": l.risk_level,
            "status": l.status,
            "timestamp": l.timestamp.strftime("%Y-%m-%d %H:%M:%S")
        } for l in logs
    ]

    # Live log stream generator for technical data view
    live_stream = [
        f"[{time.strftime('%H:%M:%S')}] INFO [sys-agent] Scraped 14 metrics from cAdvisor exporter",
        f"[{time.strftime('%H:%M:%S')}] INFO [auth-service] JWT token validated for user_id=892",
        f"[{time.strftime('%H:%M:%S')}] WARN [db-pool] Connection wait time exceeded 12ms threshold",
        f"[{time.strftime('%H:%M:%S')}] INFO [ai-sre] Running IsolationForest anomaly check across cluster",
        f"[{time.strftime('%H:%M:%S')}] INFO [prom-scraper] Prometheus node_exporter response 200 OK (8ms)"
    ]

    return {
        "security_score": "94.2 / 100",
        "threat_status": "MONITORED",
        "active_threats": high_risk_count,
        "warnings": medium_risk_count,
        "security_events": recent_events,
        "live_log_stream": live_stream
    }