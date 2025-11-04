-- Enable required PostgreSQL extensions
-- This script sets up the necessary extensions for the portfolio application

-- Enable pgcrypto for UUID generation and cryptographic functions
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;

-- Enable vector extension for RAG/embedding functionality
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA public;

-- Verify extensions are installed
DO $$
BEGIN
    -- Check if pgcrypto is available
    IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto') THEN
        RAISE EXCEPTION 'pgcrypto extension failed to install';
    END IF;
    
    -- Check if vector is available
    IF NOT EXISTS (SELECT 1 FROM pg_extension WHERE extname = 'vector') THEN
        RAISE EXCEPTION 'vector extension failed to install';
    END IF;
    
    RAISE NOTICE 'All required extensions installed successfully';
END
$$;
