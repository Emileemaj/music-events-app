# Music Events Application - Production Setup

This document describes how to run the Music Events application in both development and production environments using Docker.

## Development Setup

```bash
# Start the development environment
docker-compose up --build

# Access the application
open http://localhost:3001
```

## Production Setup

1. Create a .env file with your production settings:
```bash
SQL_PASSWORD=YourSecurePassword123!
```

2. Start the production environment:
```bash
docker-compose -f docker-compose.prod.yml up --build

# Access the application
open http://localhost:3001
```

## Features

### Automatic Database Initialization
- The SQL Server container automatically initializes the database using the script in `docker/init-db.sh`
- Database schema and stored procedures are created on first run
- Data persists across container restarts in a Docker volume

### Health Checks
- SQL Server: Checks database connectivity every 10s
- Node.js App: Exposes `/health` endpoint that verifies:
  - Application is running
  - Database connection is working
  - GET http://localhost:3001/health

### Production Optimizations
1. Multi-stage Docker builds
   - Smaller final image
   - Only production dependencies included
   - React app pre-built and served from Node.js

2. Security
   - Non-root user for Node.js app
   - No development dependencies in production
   - Memory limits enforced
   - Secure defaults for SQL Server

3. Resource Management
   - Memory limits for both services
   - Proper signal handling with tini
   - Optimized Node.js production settings

## Monitoring

Monitor container health:
```bash
docker-compose -f docker-compose.prod.yml ps
docker-compose -f docker-compose.prod.yml logs -f
```

## Backup

Backup the database:
```bash
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd -S localhost \
  -U sa -P "$SQL_PASSWORD" \
  -Q "BACKUP DATABASE MusicEventsDb TO DISK = '/var/opt/mssql/backup/musicevents.bak'"
```