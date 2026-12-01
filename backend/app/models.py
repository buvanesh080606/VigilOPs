from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from .database import Base

class IncidentHistory(Base):
    __tablename__ = "incident_history"

    id = Column(Integer, primary_key=True, index=True)
    incident_title = Column(String(255), nullable=False)
    severity = Column(String(50), nullable=False) # CRITICAL, WARNING, INFO
    service_name = Column(String(100), nullable=False)
    root_cause = Column(Text, nullable=False)
    resolution = Column(Text, nullable=False)
    recovery_status = Column(String(50), default="RESOLVED") # RESOLVED, AUTO_HEALED, PENDING
    match_keywords = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

class AutoHealingLog(Base):
    __tablename__ = "auto_healing_logs"

    id = Column(Integer, primary_key=True, index=True)
    trigger_event = Column(String(255), nullable=False)
    service_name = Column(String(100), nullable=False)
    action_taken = Column(String(255), nullable=False)
    status = Column(String(50), default="SUCCESS") # SUCCESS, EXECUTING, FAILED
    execution_time_ms = Column(Float, default=120.0)
    details = Column(Text, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)

class SecurityLog(Base):
    __tablename__ = "security_logs"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(100), nullable=False) # AUTH_FAILURE, ANOMALY_SPIKE, DDoS_PATTERN, PORT_SCAN
    source_ip = Column(String(50), default="10.0.4.12")
    description = Column(Text, nullable=False)
    risk_level = Column(String(50), default="MEDIUM") # HIGH, MEDIUM, LOW
    status = Column(String(50), default="INVESTIGATING")
    timestamp = Column(DateTime, default=datetime.utcnow)

class SystemMetricSnapshot(Base):
    __tablename__ = "system_metric_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    server_name = Column(String(100), nullable=False)
    cpu_usage = Column(Float, nullable=False)
    memory_usage = Column(Float, nullable=False)
    disk_usage = Column(Float, nullable=False)
    latency_ms = Column(Float, nullable=False)
    error_rate = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
