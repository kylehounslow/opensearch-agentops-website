---
title: Troubleshooting Guide
description: Common issues and solutions for OpenSearch AgentOps deployment and usage.
---

# Troubleshooting Guide

This guide covers common issues when setting up and using OpenSearch AgentOps, with step-by-step solutions.

## Quick Diagnostics

### Check Service Health

```bash
# View all services status
docker compose ps

# Check logs for specific service
docker compose logs <service-name>

# Check resource usage  
docker stats --no-stream
```

### Verify Stack Connectivity

```bash
# OpenSearch cluster health
curl -k -u admin:My_password_123!@# https://localhost:9200/_cluster/health

# OTel Collector metrics endpoint  
curl http://localhost:8888/metrics

# Check if traces are being received
curl -k -u admin:My_password_123!@# https://localhost:9200/_cat/indices?v | grep traces
```

## Common Issues

### 1. Services Won't Start

#### Symptom
```bash
docker compose ps
# Shows services as "Exited" or "Restarting"
```

#### Causes & Solutions

**Insufficient Memory**
```bash
# Check available memory
free -h

# Increase Docker memory limit to 6GB+ in Docker Desktop
# Or reduce service memory limits in .env:
OPENSEARCH_MEMORY_LIMIT=1g
DATA_PREPPER_MEMORY_LIMIT=512m
```

**Port Conflicts**
```bash
# Check if ports are in use
lsof -i :9200  # OpenSearch
lsof -i :5601  # Dashboards  
lsof -i :4317  # OTel Collector

# Change ports in .env if needed:
OPENSEARCH_PORT=9201
OPENSEARCH_DASHBOARDS_PORT=5602
```

**Permission Issues (Linux)**
```bash
# Fix OpenSearch data permissions
sudo chown -R 1000:1000 /path/to/opensearch-data

# Or set vm.max_map_count
sudo sysctl -w vm.max_map_count=262144
echo 'vm.max_map_count=262144' | sudo tee -a /etc/sysctl.conf
```

### 2. OpenSearch Won't Start

#### Symptom
```bash
docker compose logs opensearch
# Shows memory or bootstrap errors
```

#### Solutions

**Memory Lock Error**
```bash
# Add to docker-compose.yml under opensearch service:
ulimits:
  memlock:
    soft: -1
    hard: -1

# Restart
docker compose down && docker compose up -d
```

**Bootstrap Password Error**
```bash
# Clear data and restart with fresh password
docker compose down -v
docker compose up -d

# Or check password in .env matches expectations
grep OPENSEARCH_PASSWORD .env
```

**Custom Build Issues**
```bash
# Force rebuild the OpenSearch image
docker compose down
docker compose build opensearch --no-cache  
docker compose up -d
```

### 3. OpenSearch Dashboards Unreachable

#### Symptom
- Browser shows "This site can't be reached" at localhost:5601
- Or login page doesn't appear

#### Solutions

**Wait for Initialization**
```bash
# Dashboards takes 2-3 minutes to start after OpenSearch
docker compose logs opensearch-dashboards

# Look for: "OpenSearch Dashboards is now available"
```

**Check Dependencies**
```bash
# Ensure OpenSearch is healthy first
curl -k -u admin:My_password_123!@# https://localhost:9200/_cluster/health

# Should return: {"status":"green"} or {"status":"yellow"}
```

**Clear Browser Cache**
```bash  
# Clear browser cache and cookies for localhost:5601
# Or try incognito/private browsing mode
```

### 4. No Traces in Dashboards

#### Symptom
- OpenSearch Dashboards loads but shows no trace data
- Discover page is empty

#### Diagnostic Steps

**Check if OTLP data is being received**
```bash
# View OTel Collector logs
docker compose logs otel-collector | grep -i "traces received"

# Check Data Prepper processing
docker compose logs data-prepper | grep -i "processed"
```

**Verify OpenSearch indices**
```bash
# List all indices
curl -k -u admin:My_password_123!@# https://localhost:9200/_cat/indices?v

# Look for:
# ss4o_traces-* (trace data)
# ss4o_logs-* (log data) 
# ss4o_metrics-* (metrics data)
```

**Test with example agents**
```bash
# Trigger weather agent
curl -X POST http://localhost:8000/invoke \\
     -H "Content-Type: application/json" \\
     -d '{"query": "test weather"}'

# Wait 30 seconds, then check for new traces
```

#### Solutions

**Missing Index Patterns**
1. Go to **Stack Management** → **Index Patterns**  
2. Create pattern: `ss4o_traces-*` with `@timestamp` as time field
3. Repeat for `ss4o_logs-*` and `ss4o_metrics-*`

**Data Prepper Configuration**
```bash
# Check Data Prepper config
cat docker-compose/data-prepper/pipelines.yaml

# Ensure OpenSearch sink credentials match .env
# Restart Data Prepper if needed
docker compose restart data-prepper
```

### 5. Agent Connection Refused

#### Symptom
```python
# Error in your agent code:
ConnectionError: HTTPSConnectionPool(host='localhost', port=4317): Max retries exceeded
```

#### Solutions

**Check OTel Collector Status**
```bash
# Ensure collector is running
docker compose ps otel-collector

# Check collector logs
docker compose logs otel-collector
```

**Verify Endpoint Configuration**
```python
# Use correct endpoint in your agent
endpoint = "http://localhost:4317"  # gRPC  
# OR
endpoint = "http://localhost:4318/v1/traces"  # HTTP
```

**Network Issues**
```bash
# Test connectivity
telnet localhost 4317

# Or use curl for HTTP endpoint
curl -v http://localhost:4318/v1/traces
```

### 6. High Memory Usage

#### Symptom
```bash  
docker stats
# Shows >90% memory usage, system becomes slow
```

#### Solutions

**Reduce Memory Limits**
```bash
# Edit .env file
OPENSEARCH_MEMORY_LIMIT=1g
OPENSEARCH_JAVA_OPTS=-Xms512m -Xmx512m  
DATA_PREPPER_MEMORY_LIMIT=512m
OTEL_COLLECTOR_MEMORY_LIMIT=256m
DASHBOARDS_MEMORY_LIMIT=1g

# Restart
docker compose down && docker compose up -d
```

**Disable Examples**
```bash
# Comment out in .env to run core stack only  
# INCLUDE_COMPOSE_EXAMPLES=docker-compose.examples.yml

# Restart
docker compose down && docker compose up -d
```

**Reduce Retention**
```bash
# In .env, reduce data retention
PROMETHEUS_RETENTION=7d  # Default: 15d

# For OpenSearch, set up index lifecycle policies
```

### 7. SSL/Certificate Errors

#### Symptom
```bash
curl https://localhost:9200
# SSL certificate verification failed
```

#### Solutions

**Use -k flag for development**
```bash
# Skip certificate verification  
curl -k -u admin:My_password_123!@# https://localhost:9200/_cluster/health
```

**Agent Configuration**
```python
# In your agent code, disable SSL verification for development
import ssl
ssl_context = ssl.create_default_context()
ssl_context.check_hostname = False
ssl_context.verify_mode = ssl.CERT_NONE
```

### 8. Slow Performance

#### Symptoms
- Dashboards load slowly
- High CPU usage
- Queries timeout

#### Solutions

**Index Management**
```bash
# Check index sizes
curl -k -u admin:My_password_123!@# https://localhost:9200/_cat/indices?v&h=index,docs.count,store.size

# Delete old indices if needed
curl -k -X DELETE -u admin:My_password_123!@# https://localhost:9200/ss4o_traces-2024-01-01
```

**Query Optimization**  
- Use time range filters in Dashboards
- Limit result sets with `size` parameter
- Use field filters instead of full-text search

**Resource Allocation**
```bash
# Increase resources for heavy services
OPENSEARCH_MEMORY_LIMIT=4g
OPENSEARCH_JAVA_OPTS=-Xms2g -Xmx2g
```

## Performance Tuning

### For Development

```bash
# Minimal resource configuration  
OPENSEARCH_MEMORY_LIMIT=1g
OPENSEARCH_JAVA_OPTS=-Xms512m -Xmx512m
DATA_PREPPER_MEMORY_LIMIT=512m
PROMETHEUS_RETENTION=3d

# Disable examples
# INCLUDE_COMPOSE_EXAMPLES=docker-compose.examples.yml
```

### For Demo/Testing

```bash
# Balanced configuration
OPENSEARCH_MEMORY_LIMIT=2g  
OPENSEARCH_JAVA_OPTS=-Xms1g -Xmx1g
DATA_PREPPER_MEMORY_LIMIT=1g
PROMETHEUS_RETENTION=7d

# Keep examples enabled
INCLUDE_COMPOSE_EXAMPLES=docker-compose.examples.yml
```

### For Heavy Load

```bash
# High-performance configuration
OPENSEARCH_MEMORY_LIMIT=4g
OPENSEARCH_JAVA_OPTS=-Xms2g -Xmx2g  
DATA_PREPPER_MEMORY_LIMIT=2g
OTEL_COLLECTOR_MEMORY_LIMIT=1g

# Consider scaling horizontally for production
```

## Getting Help

### Log Analysis Commands

```bash
# Get all service logs
docker compose logs > agentops-logs.txt

# Get logs for specific timeframe  
docker compose logs --since "1h" opensearch

# Follow logs in real-time
docker compose logs -f data-prepper otel-collector
```

### System Information

```bash
# Docker version
docker --version && docker compose version

# System resources
docker system df  
docker system info

# Network information
docker network ls
docker network inspect agentops-network
```

### Reset Everything

```bash
# Nuclear option: remove all data and restart
docker compose down -v
docker system prune -a --volumes  # Be careful! Removes all unused Docker data
docker compose up -d
```

## Still Having Issues?

1. **Check the logs**: Most issues show clear error messages in service logs
2. **Review resource limits**: Ensure adequate memory and CPU 
3. **Verify configuration**: Double-check .env file settings
4. **Test connectivity**: Use curl/telnet to verify service endpoints
5. **Clean start**: Try `docker compose down -v && docker compose up -d`

For additional help:
- **GitHub Issues**: [Report bugs or ask questions](https://github.com/opensearch-project/agentops/issues)
- **Documentation**: [Full documentation](/opensearch-agentops-website/docs/)  
- **Community**: [OpenSearch community forums](https://forum.opensearch.org/)

---

:::tip[Pro Tip]
Keep the [Quick Start guide](/opensearch-agentops-website/docs/quick-start/) handy - it includes the essential commands for verifying your installation.
:::