# Docker Deployment Guide

## Prerequisites
- Docker installed (version 20.10 or higher)
- Docker Compose installed (version 2.0 or higher)

## Quick Start

### Build and Run
```bash
# Build and start the application
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the application
docker-compose down
```

The application will be available at: http://localhost:3000

## Environment Variables

The application uses the following environment variables (already configured in .env):
- `VITE_SUPABASE_URL` - Supabase backend URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` - Supabase anon key
- `VITE_SUPABASE_PROJECT_ID` - Supabase project ID

These are baked into the build during the Docker image creation.

## Commands

### Build the image
```bash
docker-compose build
```

### Start the application
```bash
docker-compose up -d
```

### View logs
```bash
docker-compose logs -f weaviate-dashboard
```

### Stop the application
```bash
docker-compose down
```

### Rebuild and restart
```bash
docker-compose up -d --build
```

### Remove all containers and volumes
```bash
docker-compose down -v
```

## Troubleshooting

### Port already in use
If port 3000 is already in use, modify the port mapping in `docker-compose.yml`:
```yaml
ports:
  - "8080:80"  # Change 3000 to your preferred port
```

### View container status
```bash
docker-compose ps
```

### Access container shell
```bash
docker-compose exec weaviate-dashboard sh
```

## Production Considerations

For production deployment, consider:
1. Using a reverse proxy (e.g., Traefik, Nginx) with SSL/TLS
2. Setting up proper logging and monitoring
3. Configuring resource limits in docker-compose.yml
4. Using Docker secrets for sensitive environment variables
5. Implementing health checks and automatic restarts
