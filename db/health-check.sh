#!/bin/bash

# Database Health Check Script
# This script verifies that the database is properly initialized and ready for use

set -e

# Configuration
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-portfolio_rag}"
DB_USER="${DB_USER:-flip}"
DB_PASSWORD="${DB_PASSWORD:-mxlj}"

echo "🔍 Checking database health..."
echo "Host: $DB_HOST:$DB_PORT"
echo "Database: $DB_NAME"
echo "User: $DB_USER"
echo ""

# Function to run SQL queries
run_query() {
    PGPASSWORD=$DB_PASSWORD psql -h $DB_HOST -p $DB_PORT -U $DB_USER -d $DB_NAME -t -c "$1" 2>/dev/null
}

# Check if database is accessible
echo "📡 Testing database connection..."
if run_query "SELECT 1;" > /dev/null; then
    echo "✅ Database connection successful"
else
    echo "❌ Database connection failed"
    exit 1
fi

# Check extensions
echo "🧩 Checking extensions..."
PGCRYPTO_COUNT=$(run_query "SELECT COUNT(*) FROM pg_extension WHERE extname = 'pgcrypto';" | tr -d ' ')
VECTOR_COUNT=$(run_query "SELECT COUNT(*) FROM pg_extension WHERE extname = 'vector';" | tr -d ' ')

if [ "$PGCRYPTO_COUNT" = "1" ]; then
    echo "✅ pgcrypto extension installed"
else
    echo "❌ pgcrypto extension missing"
    exit 1
fi

if [ "$VECTOR_COUNT" = "1" ]; then
    echo "✅ vector extension installed"
else
    echo "❌ vector extension missing"
    exit 1
fi

# Check tables
echo "📋 Checking tables..."
TABLES=("message_threads" "messages" "profile_chunks")

for table in "${TABLES[@]}"; do
    TABLE_COUNT=$(run_query "SELECT COUNT(*) FROM information_schema.tables WHERE table_name = '$table';" | tr -d ' ')
    if [ "$TABLE_COUNT" = "1" ]; then
        echo "✅ Table '$table' exists"
    else
        echo "❌ Table '$table' missing"
        exit 1
    fi
done

# Check sequences
echo "🔢 Checking sequences..."
SEQUENCES=("messages_id_seq" "profile_chunks_id_seq")

for seq in "${SEQUENCES[@]}"; do
    SEQ_COUNT=$(run_query "SELECT COUNT(*) FROM information_schema.sequences WHERE sequence_name = '$seq';" | tr -d ' ')
    if [ "$SEQ_COUNT" = "1" ]; then
        echo "✅ Sequence '$seq' exists"
    else
        echo "❌ Sequence '$seq' missing"
        exit 1
    fi
done

# Check indexes
echo "📇 Checking critical indexes..."
VECTOR_INDEX_COUNT=$(run_query "SELECT COUNT(*) FROM pg_indexes WHERE indexname = 'profile_chunks_embed_hnsw';" | tr -d ' ')

if [ "$VECTOR_INDEX_COUNT" = "1" ]; then
    echo "✅ Vector similarity index exists"
else
    echo "❌ Vector similarity index missing"
    exit 1
fi

# Check permissions
echo "🔐 Checking user permissions..."
PERM_COUNT=$(run_query "SELECT COUNT(*) FROM information_schema.role_table_grants WHERE grantee = '$DB_USER' AND table_name = 'message_threads';" | tr -d ' ')

if [ "$PERM_COUNT" -gt "0" ]; then
    echo "✅ User permissions configured"
else
    echo "❌ User permissions missing"
    exit 1
fi

# Display table counts
echo ""
echo "📊 Database Statistics:"
for table in "${TABLES[@]}"; do
    COUNT=$(run_query "SELECT COUNT(*) FROM $table;" | tr -d ' ')
    echo "  - $table: $COUNT rows"
done

echo ""
echo "🎉 Database health check passed! Database is ready for use."
