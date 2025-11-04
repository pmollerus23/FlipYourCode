# Database Setup and Management

This directory contains all the database initialization and management scripts for the PortfolioApp.

## Overview

The database uses PostgreSQL with the following extensions:
- **pgcrypto**: For UUID generation and cryptographic functions
- **vector**: For storing and querying embeddings (RAG functionality)

## Database Schema

### Tables

1. **message_threads**: Stores conversation threads for the contact system
   - `thread_id` (UUID, primary key)
   - `subject` (text)
   - `guest_email` (text, not null)
   - `guest_name` (text)
   - `created_at` (timestamp with timezone)

2. **messages**: Stores individual messages within threads
   - `id` (bigint, primary key)
   - `thread_id` (UUID, foreign key)
   - `from_user_id` (text)
   - `direction` (text, check constraint: 'guest_to_me' or 'me_to_guest')
   - `body` (text, not null)
   - `created_at` (timestamp with timezone)

3. **profile_chunks**: Stores text chunks with embeddings for RAG
   - `id` (bigint, primary key)
   - `doc_id` (text, not null)
   - `author` (text)
   - `section` (text)
   - `content_md` (text, not null)
   - `embedding` (vector(1536), not null)
   - `tokens` (integer)
   - `created_at` (timestamp with timezone)

## Directory Structure

```
db/
├── init/                    # Database initialization scripts (run in order)
│   ├── 01-init-user.sql    # Creates application user and grants privileges
│   ├── 02-extensions.sql   # Installs required PostgreSQL extensions
│   ├── 03-schema.sql       # Creates tables, sequences, and indexes
│   ├── 04-permissions.sql  # Sets up permissions for application user
│   └── 05-seed-data.sql    # Optional seed data (commented out by default)
├── health-check.sh         # Database health verification script
├── manage.sh              # Database management utilities
└── README.md              # This file
```

## Quick Start

### 1. Start the Database Container

The database will be automatically initialized when you start the containers:

```bash
# Start all services
docker-compose up -d

# Or start just the database
docker-compose up -d database
```

### 2. Verify Database Health

```bash
# Run health check
./db/health-check.sh

# Or use the management script
./db/manage.sh health
```

### 3. Access the Database

```bash
# Open shell as application user
./db/manage.sh shell

# Open shell as admin user
./db/manage.sh admin
```

## Management Scripts

### health-check.sh

Verifies that the database is properly initialized and ready for use.

```bash
./db/health-check.sh
```

### manage.sh

Comprehensive database management utility with the following commands:

```bash
# Initialize database (if not already done)
./db/manage.sh init

# Create a backup
./db/manage.sh backup

# Restore from backup
./db/manage.sh restore --backup-file backup.sql

# Reset database (WARNING: destroys all data)
./db/manage.sh reset

# Run health check
./db/manage.sh health

# Open psql shell as application user
./db/manage.sh shell

# Open psql shell as admin user
./db/manage.sh admin

# Show database container logs
./db/manage.sh logs
```

## Initialization Process

The database initialization happens automatically when the PostgreSQL container starts for the first time. The scripts in `db/init/` are executed in alphabetical order:

1. **01-init-user.sql**: Creates the `flip` user with necessary privileges
2. **02-extensions.sql**: Installs `pgcrypto` and `vector` extensions
3. **03-schema.sql**: Creates all tables, sequences, and indexes
4. **04-permissions.sql**: Grants appropriate permissions to the application user
5. **05-seed-data.sql**: Optional seed data (commented out by default)

## Configuration

The database configuration is managed through environment variables in the Docker Compose files:

- **Database Name**: `portfolio_rag`
- **Admin User**: `postgres`
- **Admin Password**: `change_me` (should be changed in production)
- **Application User**: `flip`
- **Application Password**: `mxlj` (should be changed in production)
- **Port**: `5432` (internal), `5433` (external)

## Backup and Restore

### Creating Backups

```bash
# Create a timestamped backup
./db/manage.sh backup

# Manual backup with custom name
pg_dump -h localhost -p 5433 -U flip -d portfolio_rag > my_backup.sql
```

### Restoring Backups

```bash
# Restore using management script
./db/manage.sh restore --backup-file my_backup.sql

# Manual restore
psql -h localhost -p 5433 -U flip -d portfolio_rag < my_backup.sql
```

## Troubleshooting

### Database Connection Issues

1. Ensure the database container is running:
   ```bash
   docker-compose ps database
   ```

2. Check database logs:
   ```bash
   ./db/manage.sh logs
   ```

3. Verify network connectivity:
   ```bash
   nc -z localhost 5433
   ```

### Permission Issues

If you encounter permission errors:

1. Check user permissions:
   ```bash
   ./db/manage.sh admin
   \du flip
   ```

2. Re-run permission script:
   ```bash
   ./db/manage.sh admin
   \i /docker-entrypoint-initdb.d/04-permissions.sql
   ```

### Extension Issues

If vector or pgcrypto extensions are missing:

1. Check installed extensions:
   ```bash
   ./db/manage.sh shell
   \dx
   ```

2. Reinstall extensions:
   ```bash
   ./db/manage.sh admin
   \i /docker-entrypoint-initdb.d/02-extensions.sql
   ```

## Security Notes

- Change default passwords in production
- Use environment variables for sensitive configuration
- Restrict database access to necessary hosts only
- Regular backups are essential
- Monitor database logs for suspicious activity

## Performance Optimization

The schema includes several optimizations:

1. **HNSW Index**: Efficient vector similarity search for RAG
2. **B-tree Indexes**: Fast lookups on commonly queried columns
3. **GIN Index**: Full-text search on profile content
4. **Connection Pooling**: Configured in application connection string

For production, consider:
- Adjusting `shared_buffers` and other PostgreSQL settings
- Monitoring query performance with `pg_stat_statements`
- Regular VACUUM and ANALYZE operations
