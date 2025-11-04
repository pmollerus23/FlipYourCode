# PortfolioApp Docker Setup

This guide explains how to run the PortfolioApp using Docker and Docker Compose.

## Prerequisites

- Docker
- Docker Compose

## Services

- **server**: .NET 9.0 Web API backend
- **webapp**: React/Vite frontend with Nginx

## Quick Start

### Production Mode

Build and run both services in production mode:

```bash
docker-compose up --build
```

This will start:
- Backend API on http://localhost:5000
- Frontend webapp on http://localhost:3000

### Development Mode

For development with hot reloading:

```bash
docker-compose -f compose.yaml -f compose.dev.yaml up --build
```

This will start:
- Backend API on http://localhost:5000 (with volume mounting for live code changes)
- Frontend webapp on http://localhost:3000 (with Vite dev server and hot reload)

**Note**: Both production and development modes now use the same external ports for consistency.

## Environment Variables

### Backend (server)
Environment variables are configured directly in Docker Compose files:
- Production values in `compose.yaml`
- Development overrides in `compose.dev.yaml`

Additional configuration in `server/appsettings.json` or `server/appsettings.Development.json`

### Frontend (webapp)
Environment variables are injected via Docker Compose:

**Development (`compose.dev.yaml`)**:
```yaml
webapp:
  environment:
    - VITE_AUTH0_DOMAIN=your-auth0-domain
    - VITE_AUTH0_CLIENT_ID=your-auth0-client-id
    - VITE_AUTH0_AUDIENCE=your-auth0-audience
    - VITE_API_BASE=http://localhost:5000
```

**Production (`compose.yaml`)**:
```yaml
webapp:
  environment:
    - VITE_AUTH0_DOMAIN=your-production-domain
    - VITE_AUTH0_CLIENT_ID=your-production-client-id
    - VITE_AUTH0_AUDIENCE=your-production-audience
    - VITE_API_BASE=http://localhost:5000
```

## Docker Commands

### Build specific service
```bash
docker-compose build server
docker-compose build webapp
```

### Run specific service
```bash
docker-compose up server
docker-compose up webapp
```

### View logs
```bash
docker-compose logs server
docker-compose logs webapp
docker-compose logs -f  # Follow logs for all services
```

### Stop services
```bash
docker-compose down
```

### Remove volumes and networks
```bash
docker-compose down -v --remove-orphans
```

## Troubleshooting

### Port conflicts
If ports 3000 or 5000 are already in use, modify the port mappings in `compose.yaml`:

```yaml
services:
  server:
    ports:
      - "5001:8080"  # Change from 5000 to 5001
  webapp:
    ports:
      - "3001:80"    # Change from 3000 to 3001
```

### Build issues
Clear Docker cache and rebuild:

```bash
docker-compose down
docker system prune -f
docker-compose build --no-cache
docker-compose up
```

### Environment issues
Ensure all required environment variables are set in the Docker Compose files (`compose.yaml` and `compose.dev.yaml`).

## Architecture

```
┌─────────────────┐     ┌─────────────────┐
│                 │     │                 │
│   Frontend      │────▶│    Backend      │
│   (React/Vite)  │     │   (.NET API)    │
│   Port: 3000    │     │   Port: 5000    │
│                 │     │                 │
└─────────────────┘     └─────────────────┘
```

The frontend proxies API requests to the backend through nginx configuration.
