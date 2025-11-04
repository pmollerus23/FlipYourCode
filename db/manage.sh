#!/bin/bash

# Database Management Script for PortfolioApp
# Provides common database operations for development and maintenance

set -e

# Configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-portfolio_rag}"
DB_USER="${DB_USER:-flip}"
DB_PASSWORD="${DB_PASSWORD:-mxlj}"
ADMIN_USER="${ADMIN_USER:-postgres}"
ADMIN_PASSWORD="${ADMIN_PASSWORD:-change_me}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

print_usage() {
    echo "PortfolioApp Database Management Script"
    echo ""
    echo "Usage: $0 <command> [options]"
    echo ""
    echo "Commands:"
    echo "  init       - Initialize the database with schema and data"
    echo "  reset      - Drop and recreate the database (WARNING: destroys all data)"
    echo "  backup     - Create a backup of the database"
    echo "  restore    - Restore database from backup"
    echo "  health     - Run health check on the database"
    echo "  shell      - Open psql shell as application user"
    echo "  admin      - Open psql shell as admin user"
    echo "  logs       - Show database container logs"
    echo ""
    echo "Options:"
    echo "  --backup-file <file>  - Specify backup file for restore command"
    echo "  --host <host>         - Database host (default: localhost)"
    echo "  --port <port>         - Database port (default: 5432)"
    echo ""
    echo "Examples:"
    echo "  $0 init"
    echo "  $0 backup"
    echo "  $0 restore --backup-file ./backup.sql"
    echo "  $0 health"
}

run_query_as_admin() {
    PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER -d $DB_NAME -c "$1"
}

run_query_as_user() {
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -c "$1"
}

init_database() {
    echo -e "${BLUE}🚀 Initializing database...${NC}"
    
    # Check if database exists
    if PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
        echo -e "${GREEN}✅ Database '$DB_NAME' already exists${NC}"
    else
        echo -e "${YELLOW}📝 Creating database '$DB_NAME'...${NC}"
        PGPASSWORD=$ADMIN_PASSWORD createdb -h $DB_HOST -p $DB_PORT -U $ADMIN_USER $DB_NAME
    fi
    
    # Run initialization scripts
    for script in /home/flip/Projects/PortfolioApp/db/init/*.sql; do
        if [ -f "$script" ]; then
            echo -e "${BLUE}📄 Running $(basename $script)...${NC}"
            PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER -d $DB_NAME -f "$script"
        fi
    done
    
    echo -e "${GREEN}🎉 Database initialization complete!${NC}"
}

reset_database() {
    echo -e "${RED}⚠️  WARNING: This will destroy all data in the database!${NC}"
    read -p "Are you sure you want to continue? (type 'yes' to confirm): " confirm
    
    if [ "$confirm" != "yes" ]; then
        echo "Operation cancelled."
        exit 0
    fi
    
    echo -e "${YELLOW}🗑️  Dropping database...${NC}"
    PGPASSWORD=$ADMIN_PASSWORD dropdb -h $DB_HOST -p $DB_PORT -U $ADMIN_USER --if-exists $DB_NAME
    
    echo -e "${BLUE}🔄 Recreating database...${NC}"
    init_database
}

backup_database() {
    BACKUP_FILE="portfolio_backup_$(date +%Y%m%d_%H%M%S).sql"
    echo -e "${BLUE}💾 Creating backup: $BACKUP_FILE${NC}"
    
    PGPASSWORD=$DB_PASSWORD pg_dump -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME > "$BACKUP_FILE"
    
    echo -e "${GREEN}✅ Backup created: $BACKUP_FILE${NC}"
}

restore_database() {
    if [ -z "$BACKUP_FILE" ]; then
        echo -e "${RED}❌ Error: Backup file not specified. Use --backup-file option.${NC}"
        exit 1
    fi
    
    if [ ! -f "$BACKUP_FILE" ]; then
        echo -e "${RED}❌ Error: Backup file '$BACKUP_FILE' not found.${NC}"
        exit 1
    fi
    
    echo -e "${YELLOW}📥 Restoring from backup: $BACKUP_FILE${NC}"
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME < "$BACKUP_FILE"
    
    echo -e "${GREEN}✅ Database restored successfully${NC}"
}

health_check() {
    echo -e "${BLUE}🔍 Running database health check...${NC}"
    /home/flip/Projects/PortfolioApp/db/health-check.sh
}

open_shell() {
    echo -e "${BLUE}🐚 Opening psql shell as user '$DB_USER'...${NC}"
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME
}

open_admin_shell() {
    echo -e "${BLUE}🔧 Opening psql shell as admin user '$ADMIN_USER'...${NC}"
    PGPASSWORD=$ADMIN_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $ADMIN_USER -d $DB_NAME
}

show_logs() {
    echo -e "${BLUE}📋 Showing database container logs...${NC}"
    docker logs portfolio-db --tail=50 -f
}

# Parse command line arguments
COMMAND=""
BACKUP_FILE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        init|reset|backup|restore|health|shell|admin|logs)
            COMMAND="$1"
            shift
            ;;
        --backup-file)
            BACKUP_FILE="$2"
            shift 2
            ;;
        --host)
            DB_HOST="$2"
            shift 2
            ;;
        --port)
            DB_PORT="$2"
            shift 2
            ;;
        -h|--help)
            print_usage
            exit 0
            ;;
        *)
            echo -e "${RED}❌ Unknown option: $1${NC}"
            print_usage
            exit 1
            ;;
    esac
done

# Execute command
case $COMMAND in
    init)
        init_database
        ;;
    reset)
        reset_database
        ;;
    backup)
        backup_database
        ;;
    restore)
        restore_database
        ;;
    health)
        health_check
        ;;
    shell)
        open_shell
        ;;
    admin)
        open_admin_shell
        ;;
    logs)
        show_logs
        ;;
    "")
        echo -e "${RED}❌ No command specified${NC}"
        print_usage
        exit 1
        ;;
    *)
        echo -e "${RED}❌ Unknown command: $COMMAND${NC}"
        print_usage
        exit 1
        ;;
esac
