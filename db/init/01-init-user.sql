-- Create the application user and database
-- This script runs as the postgres superuser during container initialization
-- Password is read from DB_APP_PASSWORD environment variable

-- Create the flip user if it doesn't exist
-- Note: Password should be set via DB_APP_PASSWORD environment variable
DO $$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'flip') THEN
        -- Password will be interpolated from environment variable by docker-entrypoint
        CREATE ROLE flip WITH LOGIN PASSWORD :'DB_APP_PASSWORD';
    END IF;
END
$$;

-- Grant necessary privileges to flip user
ALTER USER flip CREATEDB;
GRANT ALL PRIVILEGES ON DATABASE portfolio_rag TO flip;

-- Set default privileges for future objects
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO flip;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO flip;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO flip;
