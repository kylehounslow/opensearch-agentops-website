---
title: Quick Start (5 Minutes)
description: Get AgentOps running and see your first traces in under 5 minutes.
---

# Quick Start (5 Minutes)

Get OpenSearch AgentOps up and running with example traces in under 5 minutes.

## Prerequisites

- Docker & Docker Compose installed
- 4GB+ RAM available  
- Git for cloning

## 1. Clone and Start

```bash
# Clone and start the stack
git clone https://github.com/opensearch-project/agentops.git
cd agentops
docker compose up -d
```

## 2. Wait for Services (2-3 minutes)

```bash  
# Check services are running
docker compose ps

# Verify OpenSearch is ready (wait for "green" or "yellow")
curl -k -u admin:My_password_123!@# https://localhost:9200/_cluster/health
```

## 3. View Live Traces

1. **Open**: [http://localhost:5601](http://localhost:5601) 
2. **Login**: `admin` / `My_password_123!@#`
3. **Go to**: Discover → View live traces from example agents

## 4. Test an Agent

```bash
# Call the weather agent
curl -X POST http://localhost:8000/invoke \\
     -H "Content-Type: application/json" \\
     -d '{"query": "What is the weather in Tokyo?"}'

# Call the travel planner  
curl -X POST http://localhost:8003/plan \\
     -H "Content-Type: application/json" \\
     -d '{"destination": "Paris", "dates": "2024-06-01 to 2024-06-07"}'
```

## 5. Explore Your Data

In OpenSearch Dashboards:
- **Filter by service**: `service.name: weather-agent`
- **View trace details**: Click any trace to see spans
- **Check metrics**: Go to Visualize for performance data

## What's Running?

| Service | URL | Purpose |
|---------|-----|---------|  
| OpenSearch Dashboards | [localhost:5601](http://localhost:5601) | Trace visualization |
| Weather Agent | [localhost:8000](http://localhost:8000) | Example AI agent |
| Events Agent | [localhost:8002](http://localhost:8002) | Local events lookup |
| Travel Planner | [localhost:8003](http://localhost:8003) | Multi-agent orchestrator |
| Prometheus | [localhost:9090](http://localhost:9090) | Metrics dashboard |

## Next Steps

- **[Full Getting Started Guide →](/opensearch-agentops-website/docs/getting-started/)**: Complete setup and instrumentation
- **[Instrument Your Agent →](/opensearch-agentops-website/docs/instrument/)**: Add tracing to your applications  
- **[Example Projects →](/opensearch-agentops-website/docs/guides/)**: Real-world implementation examples

## Cleanup  

```bash
# Stop and remove everything
docker compose down -v
```

---

🎉 **You now have a complete AI observability stack running locally!** The example agents generate traces automatically, so you can explore the capabilities immediately.