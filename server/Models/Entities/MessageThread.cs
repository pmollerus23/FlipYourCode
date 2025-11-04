using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace server.Models.Entities
{
    [Table("message_threads")]
    public class MessageThread
    {
        [Key]
        [Column("thread_id")]
        public Guid ThreadId { get; set; }

        [Column("subject")]
        public string? Subject { get; set; }

        [Column("guest_email")]
        [Required]
        public string GuestEmail { get; set; } = string.Empty;

        [Column("guest_name")]
        public string? GuestName { get; set; }

        [Column("created_at")]
        public DateTime CreatedAt { get; set; }

        public ICollection<Message> Messages { get; set; } = new List<Message>();
    }
}