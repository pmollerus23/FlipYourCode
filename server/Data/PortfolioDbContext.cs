using Microsoft.EntityFrameworkCore;
using server.Models.Entities;
using Pgvector.EntityFrameworkCore;

namespace server.Data
{
    public class PortfolioDbContext : DbContext
    {
        public PortfolioDbContext(DbContextOptions<PortfolioDbContext> options)
            : base(options)
        {
        }

        public DbSet<MessageThread> MessageThreads { get; set; }
        public DbSet<Message> Messages { get; set; }
        public DbSet<ProfileChunk> ProfileChunks { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.HasPostgresExtension("vector");

            modelBuilder.Entity<MessageThread>(entity =>
            {
                entity.ToTable("message_threads");
                entity.HasKey(e => e.ThreadId);
                entity.Property(e => e.ThreadId).HasDefaultValueSql("gen_random_uuid()");
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
                entity.HasIndex(e => e.GuestEmail);
                entity.HasIndex(e => e.CreatedAt);

                entity.HasMany(e => e.Messages)
                      .WithOne(e => e.MessageThread)
                      .HasForeignKey(e => e.ThreadId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Message>(entity =>
            {
                entity.ToTable("messages");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).UseIdentityColumn();
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
                entity.HasIndex(e => e.ThreadId);
                entity.HasIndex(e => e.CreatedAt);
                entity.HasIndex(e => e.Direction);

                entity.ToTable(t => t.HasCheckConstraint("CK_messages_direction", 
                    "direction = ANY (ARRAY['guest_to_me'::text, 'me_to_guest'::text])"));
            });

            modelBuilder.Entity<ProfileChunk>(entity =>
            {
                entity.ToTable("profile_chunks");
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).UseIdentityColumn();
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("now()");
                entity.Property(e => e.Embedding).HasColumnType("vector(1536)");
                
                entity.HasIndex(e => e.DocId);
                entity.HasIndex(e => e.Author);
                entity.HasIndex(e => e.Section);
                
                // Vector similarity index
                entity.HasIndex(e => e.Embedding)
                      .HasMethod("hnsw")
                      .HasOperators("vector_cosine_ops")
                      .HasStorageParameter("m", 16)
                      .HasStorageParameter("ef_construction", 64);

                // Full-text search index - will be created manually if needed
            });
        }
    }
}