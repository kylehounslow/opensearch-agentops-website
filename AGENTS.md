# AGENTS.md - Steering for AI Agents

This file provides guidance for AI agents contributing to this repository.

## Project Overview

This is the documentation website for [OpenSearch AgentOps](https://github.com/opensearch-project/agentops), an OpenTelemetry-native observability platform for AI agents. The site is built with Astro and Starlight.

## Project Structure

```
/
├── src/                    # Main marketing site (Astro)
│   ├── components/         # UI components
│   ├── layouts/            # Page layouts
│   ├── pages/              # Marketing pages
│   └── styles/             # Global styles
├── starlight-docs/         # Documentation site (Astro Starlight)
│   ├── src/content/docs/   # Documentation markdown files
│   │   ├── get-started/    # Getting started guides
│   │   ├── instrument/     # Instrumentation guides (planned)
│   │   ├── observe/        # Observability guides (planned)
│   │   └── ...
│   └── astro.config.mjs    # Starlight configuration
├── public/                 # Static assets
└── scripts/                # Utility scripts
```

## Development

### Quick Start

```bash
# Main marketing site
npm install
npm run dev  # http://localhost:4321/opensearch-agentops-website/

# Docs site (separate)
cd starlight-docs
npm install
npm run dev  # http://localhost:4322/opensearch-agentops-website/docs/
```

### Build Commands

```bash
# Build everything
npm run build

# Build only main site
npm run build:main

# Build only docs
npm run build:starlight
```

### Testing

```bash
npm test
npm run test:coverage
```

## Documentation Guidelines

### Keep It Simple

Use standard tooling patterns developers already know. Avoid custom wrapper scripts.

**✅ Good:**
```bash
pip install opentelemetry-api opentelemetry-sdk opentelemetry-exporter-otlp-proto-grpc
```

Or use `requirements.txt`:
```
opentelemetry-api
opentelemetry-sdk
opentelemetry-exporter-otlp-proto-grpc
```

**❌ Avoid:**
```python
# install_requirements.py - DON'T DO THIS
import subprocess
for pkg in packages:
    subprocess.check_call([sys.executable, "-m", "pip", "install", pkg])
```

### Code Examples

- Minimal, runnable examples
- No unnecessary abstractions
- Include expected output where helpful
- Test examples actually work before committing
- Use `docker compose` (NOT `finch` or other alternatives)

### Content Structure

Each documentation page should have:
1. Clear frontmatter with title and description
2. Brief introduction
3. Prerequisites (if applicable)
4. Step-by-step instructions
5. Code examples with tabs for multiple languages
6. Troubleshooting section (for complex guides)
7. Next steps linking to related content

### Starlight Components

Use these Starlight components for better UX:

```mdx
import { Tabs, TabItem } from '@astrojs/starlight/components';

<Tabs>
<TabItem label="Python">
```python
# Python code here
```
</TabItem>
<TabItem label="JavaScript">
```javascript
// JS code here
```
</TabItem>
</Tabs>
```

### Admonitions

```mdx
:::tip[Title]
Helpful tip content
:::

:::note
Important note
:::

:::caution
Warning about potential issues
:::
```

## Content Priorities

### Currently Implemented
- [x] Getting Started guide (`get-started/index.mdx`)
- [x] Quick Start 5-minute guide (`quick-start.md`)
- [x] Instrumentation guide (`instrument.mdx`)
- [x] Troubleshooting guide (`troubleshooting.md`)

### Planned/Needed
- [ ] Observe section (trace analysis, dashboards)
- [ ] Evaluate section (agent evaluation setup)
- [ ] Deploy section (production deployment)
- [ ] Integrations section (LangChain, LlamaIndex, etc.)
- [ ] SDK reference (Python, JavaScript)

## Related Resources

- **AgentOps Stack**: https://github.com/opensearch-project/agentops
- **OpenTelemetry Gen-AI Semantic Conventions**: https://opentelemetry.io/docs/specs/semconv/gen-ai/
- **Starlight Documentation**: https://starlight.astro.build/

## Before Committing

1. Run `npm run build` in both root and `starlight-docs/`
2. Verify new pages render without 404s
3. No PII or internal URLs
4. Code examples are tested and work
5. Use `docker compose` in all user-facing documentation

## Safety Rules

- NEVER include real API keys, passwords, or credentials (except documented defaults like `admin/My_password_123!@#`)
- NEVER include PII (names, emails, internal URLs)
- NEVER include content that could damage the project's reputation
- When in doubt, leave it out
