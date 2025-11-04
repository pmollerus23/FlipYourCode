-- Insert initial/seed data for PortfolioApp
-- This script can be used to populate the database with initial data

-- ===== SAMPLE DATA (OPTIONAL) =====
-- Uncomment the sections below if you want to insert sample data

-- Sample profile chunks (uncomment to add sample data)
/*
INSERT INTO public.profile_chunks (doc_id, author, section, content_md, embedding, tokens) VALUES
('sample-bio', 'Flip', 'About', 'This is a sample bio section for testing the RAG system.', 
 '[' || array_to_string(array(select random() for i in 1..1536), ',') || ']'::vector, 15)
ON CONFLICT DO NOTHING;
*/

-- Sample message thread (uncomment to add sample data)
/*
INSERT INTO public.message_threads (subject, guest_email, guest_name) VALUES
('Test Message', 'test@example.com', 'Test User')
ON CONFLICT DO NOTHING;
*/

-- ===== VERIFICATION =====
-- Display table counts for verification
DO $$
DECLARE
    thread_count integer;
    message_count integer;
    chunk_count integer;
BEGIN
    SELECT COUNT(*) INTO thread_count FROM public.message_threads;
    SELECT COUNT(*) INTO message_count FROM public.messages;
    SELECT COUNT(*) INTO chunk_count FROM public.profile_chunks;
    
    RAISE NOTICE 'Database initialization complete:';
    RAISE NOTICE '  - Message threads: %', thread_count;
    RAISE NOTICE '  - Messages: %', message_count;
    RAISE NOTICE '  - Profile chunks: %', chunk_count;
    RAISE NOTICE 'Database is ready for use!';
END
$$;
