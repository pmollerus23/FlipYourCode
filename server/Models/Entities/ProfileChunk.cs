using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Pgvector;

namespace server.Models.Entities
{
    [Table("profile_chunks")]
    public class ProfileChunk
    {
        [Key]
        [Column("id")]
        public long Id { get; set; }

        [Column("doc_id")]
        [Required]
        public string DocId { get; set; } = string.Empty;

        [Column("author")]
        public string? Author { get; set; }

        [Column("section")]
        public string? Section { get; set; }

        [Column("content_md")]
        [Required]
        public string ContentMd { get; set; } = string.Empty;

        [Column("embedding")]
        public Vector Embedding { get; set; } = null!;

        [Column("tokens")]
        public int? Tokens { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; }
    }
}