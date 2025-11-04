-- Grant all necessary permissions to the flip user
-- This ensures the application can perform all required database operations

-- Grant permissions on all tables
GRANT ALL PRIVILEGES ON TABLE public.message_threads TO flip;
GRANT ALL PRIVILEGES ON TABLE public.messages TO flip;
GRANT ALL PRIVILEGES ON TABLE public.profile_chunks TO flip;

-- Grant permissions on all sequences
GRANT ALL PRIVILEGES ON SEQUENCE public.messages_id_seq TO flip;
GRANT ALL PRIVILEGES ON SEQUENCE public.profile_chunks_id_seq TO flip;

-- Grant usage on the public schema
GRANT USAGE ON SCHEMA public TO flip;

-- Set default privileges for future objects created by postgres user
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO flip;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO flip;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON FUNCTIONS TO flip;

-- Set default privileges for future objects created by flip user
ALTER DEFAULT PRIVILEGES FOR ROLE flip IN SCHEMA public GRANT ALL ON TABLES TO flip;
ALTER DEFAULT PRIVILEGES FOR ROLE flip IN SCHEMA public GRANT ALL ON SEQUENCES TO flip;
ALTER DEFAULT PRIVILEGES FOR ROLE flip IN SCHEMA public GRANT ALL ON FUNCTIONS TO flip;

-- Verify permissions
DO $$
BEGIN
    -- Check if flip user has the necessary privileges
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.role_table_grants 
        WHERE grantee = 'flip' AND table_name = 'message_threads'
    ) THEN
        RAISE EXCEPTION 'flip user does not have access to message_threads';
    END IF;
    
    RAISE NOTICE 'Database permissions configured successfully for user: flip';
END
$$;
