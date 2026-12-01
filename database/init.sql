-- VIGILOPS AI Database Initial Schema for PostgreSQL
CREATE TABLE IF NOT EXISTS incident_history (
    id SERIAL PRIMARY KEY,
    incident_title VARCHAR(255) NOT NULL,
    severity VARCHAR(50) NOT NULL,
    service_name VARCHAR(100) NOT NULL,
    root_cause TEXT NOT NULL,
    resolution TEXT NOT NULL,
    recovery_status VARCHAR(50) DEFAULT 'RESOLVED',
    match_keywords TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS auto_healing_logs (
    id SERIAL PRIMARY KEY,
    trigger_event VARCHAR(255) NOT NULL,
    service_name VARCHAR(100) NOT NULL,
    action_taken VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'SUCCESS',
    execution_time_ms FLOAT DEFAULT 120.0,
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS security_logs (
    id SERIAL PRIMARY KEY,
    event_type VARCHAR(100) NOT NULL,
    source_ip VARCHAR(50) DEFAULT '10.0.4.12',
    description TEXT NOT NULL,
    risk_level VARCHAR(50) DEFAULT 'MEDIUM',
    status VARCHAR(50) DEFAULT 'INVESTIGATING',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Data
INSERT INTO incident_history (incident_title, severity, service_name, root_cause, resolution, recovery_status, match_keywords)
VALUES 
('Database Connection Pool Exhaustion', 'CRITICAL', 'DATABASE', 'Thread lock contention during high traffic', 'Scaled max_connections to 250 & restarted DB', 'AUTO_HEALED', 'database latency query connection pool threads'),
('Redis Memory Spike', 'WARNING', 'REDIS-CACHE', 'High key churn during batch cache updates', 'Executed memory purge & updated eviction policy', 'RESOLVED', 'redis cache memory latency eviction drop');
