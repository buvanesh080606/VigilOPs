from typing import Dict, Any, List
from sqlalchemy.orm import Session
from .models import IncidentHistory

SEED_INCIDENTS = [
    {
        "incident_title": "Database Connection Pool Exhaustion & Thread Contention",
        "severity": "CRITICAL",
        "service_name": "DATABASE",
        "root_cause": "Unindexed full-table query in checkout module saturated maximum allowed DB worker connections (100/100).",
        "resolution": "Applied query index on transaction_id column, scaled max_connections to 250 in postgresql.conf, and restarted DB service.",
        "recovery_status": "AUTO_HEALED",
        "match_keywords": "database latency query connection pool threads"
    },
    {
        "incident_title": "Redis Memory Fragmentation Spike causing Eviction Dropouts",
        "severity": "WARNING",
        "service_name": "REDIS-CACHE",
        "root_cause": "High key churn during batch user session cache updates caused 89% memory fragmentation.",
        "resolution": "Executed MEMORY PURGE command, switched maxmemory policy to volatile-lru, and allocated +2GB RAM allocation.",
        "recovery_status": "RESOLVED",
        "match_keywords": "redis cache memory latency eviction drop"
    },
    {
        "incident_title": "Application Worker Heap Memory Leak under Traffic Load",
        "severity": "CRITICAL",
        "service_name": "SERVER-01",
        "root_cause": "Unclosed SSE event listeners accumulating in NodeJS main event loop heap.",
        "resolution": "Deployed hotfix v1.4.2 patch, garbage collected heap, and enabled node auto-recycle threshold.",
        "recovery_status": "AUTO_HEALED",
        "match_keywords": "cpu memory leak thread server node app timeout"
    },
    {
        "incident_title": "Ingress API Gateway 502 Bad Gateway Cascading Drop",
        "severity": "WARNING",
        "service_name": "API-GATEWAY",
        "root_cause": "Nginx keepalive connection timeout misconfigured relative to backend upstream keepalive.",
        "resolution": "Updated nginx.conf keepalive_timeout to 65s and reloaded Nginx service daemon.",
        "recovery_status": "RESOLVED",
        "match_keywords": "gateway nginx 502 error latency proxy routing"
    }
]

def seed_incident_memory_if_empty(db: Session):
    count = db.query(IncidentHistory).count()
    if count == 0:
        for item in SEED_INCIDENTS:
            rec = IncidentHistory(
                incident_title=item["incident_title"],
                severity=item["severity"],
                service_name=item["service_name"],
                root_cause=item["root_cause"],
                resolution=item["resolution"],
                recovery_status=item["recovery_status"],
                match_keywords=item["match_keywords"]
            )
            db.add(rec)
        db.commit()

def search_incident_memory(query: str, db: Session) -> List[Dict[str, Any]]:
    seed_incident_memory_if_empty(db)
    
    query_terms = [t.lower() for t in query.split()] if query else []
    all_records = db.query(IncidentHistory).all()
    
    results = []
    for r in all_records:
        text_corpus = f"{r.incident_title} {r.service_name} {r.root_cause} {r.resolution} {r.match_keywords or ''}".lower()
        
        # Calculate simple term frequency similarity score
        matches = sum(1 for term in query_terms if term in text_corpus) if query_terms else 1
        score = min(99.0, max(45.0, (matches / (len(query_terms) or 1)) * 95.0))
        
        results.append({
            "id": r.id,
            "incident_title": r.incident_title,
            "severity": r.severity,
            "service_name": r.service_name,
            "root_cause": r.root_cause,
            "resolution": r.resolution,
            "recovery_status": r.recovery_status,
            "similarity_score": round(score, 1),
            "match_percent": f"{round(score, 1)}%",
            "timestamp": r.timestamp.strftime("%Y-%m-%d %H:%M")
        })

    # Sort by highest similarity score
    results.sort(key=lambda x: x["similarity_score"], reverse=True)
    return results

def add_new_incident_memory(title: str, severity: str, service: str, root_cause: str, resolution: str, db: Session):
    rec = IncidentHistory(
        incident_title=title,
        severity=severity,
        service_name=service,
        root_cause=root_cause,
        resolution=resolution,
        recovery_status="AUTO_HEALED",
        match_keywords=f"{service} {title}".lower()
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return rec
