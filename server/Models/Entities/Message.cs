using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace server.Models.Entities
{
    [Table("messages")]
    public class Message
    {
        [Key]
        [Column("id")]
        public long Id { get; set; }

        [Column("thread_id")]
        [Required]
        public Guid ThreadId { get; set; }

        [Column("from_user_id")]
        public string? FromUserId { get; set; }

        [Column("direction")]
        [Required]
        public string Direction { get; set; } = string.Empty;

        [Column("body")]
        [Required]
        public string Body { get; set; } = string.Empty;

        [Column("created_at")]
        public DateTime CreatedAt { get; set; }

        [ForeignKey("ThreadId")]
        public MessageThread MessageThread { get; set; } = null!;
    }
}