-- Create database schema for PortfolioApp
-- This script creates all tables, sequences, and indexes

-- ===== MESSAGE THREADS TABLE =====
-- Stores conversation threads for the contact system
CREATE TABLE IF NOT EXISTS public.message_threads (
    thread_id uuid DEFAULT gen_random_uuid() NOT NULL,
    subject text,
    guest_email text NOT NULL,
    guest_name text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT message_threads_pkey PRIMARY KEY (thread_id)
);

-- Add index for efficient querying by email
CREATE INDEX IF NOT EXISTS idx_message_threads_guest_email ON public.message_threads(guest_email);
CREATE INDEX IF NOT EXISTS idx_message_threads_created_at ON public.message_threads(created_at DESC);

-- ===== MESSAGES TABLE =====
-- Stores individual messages within threads
CREATE SEQUENCE IF NOT EXISTS public.messages_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

CREATE TABLE IF NOT EXISTS public.messages (
    id bigint DEFAULT nextval('public.messages_id_seq'::regclass) NOT NULL,
    thread_id uuid NOT NULL,
    from_user_id text,
    direction text NOT NULL,
    body text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT messages_pkey PRIMARY KEY (id),
    CONSTRAINT messages_direction_check CHECK ((direction = ANY (ARRAY['guest_to_me'::text, 'me_to_guest'::text]))),
    CONSTRAINT messages_thread_id_fkey FOREIGN KEY (thread_id) REFERENCES public.message_threads(thread_id) ON DELETE CASCADE
);

-- Add indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_messages_thread_id ON public.messages(thread_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_direction ON public.messages(direction);

-- ===== PROFILE CHUNKS TABLE =====
-- Stores text chunks with embeddings for RAG functionality
CREATE SEQUENCE IF NOT EXISTS public.profile_chunks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;

CREATE TABLE IF NOT EXISTS public.profile_chunks (
    id bigint DEFAULT nextval('public.profile_chunks_id_seq'::regclass) NOT NULL,
    doc_id text NOT NULL,
    author text,
    section text,
    content_md text NOT NULL,
    embedding public.vector(1536) NOT NULL,
    tokens integer,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT profile_chunks_pkey PRIMARY KEY (id)
);

-- Add indexes for efficient querying and vector search
CREATE INDEX IF NOT EXISTS idx_profile_chunks_doc_id ON public.profile_chunks(doc_id);
CREATE INDEX IF NOT EXISTS idx_profile_chunks_author ON public.profile_chunks(author);
CREATE INDEX IF NOT EXISTS idx_profile_chunks_section ON public.profile_chunks(section);

-- Create HNSW index for efficient vector similarity search
-- This is crucial for RAG performance
CREATE INDEX IF NOT EXISTS profile_chunks_embed_hnsw 
ON public.profile_chunks 
USING hnsw (embedding public.vector_cosine_ops)
WITH (m = 16, ef_construction = 64);

-- Add a GIN index for full-text search on content
CREATE INDEX IF NOT EXISTS idx_profile_chunks_content_fts 
ON public.profile_chunks 
USING gin(to_tsvector('english', content_md));


-- ===== VERIFY SCHEMA CREATION =====
DO $$
BEGIN
    -- Verify all tables exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'message_threads') THEN
        RAISE EXCEPTION 'message_threads table was not created';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'messages') THEN
        RAISE EXCEPTION 'messages table was not created';
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'profile_chunks') THEN
        RAISE EXCEPTION 'profile_chunks table was not created';
    END IF;
    
    
    RAISE NOTICE 'All database tables created successfully';
END
$$;
