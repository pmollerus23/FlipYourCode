using System.ComponentModel.DataAnnotations;

namespace server.Models
{
    public sealed class ContactRequest
    {
        [Required, EmailAddress] public string Email { get; set; } = default!;
        [Required, StringLength(120)] public string Subject { get; set; } = "New inquiry";
        [StringLength(120)] public string? Name { get; set; }
        [Required, StringLength(8000, MinimumLength = 2)] public string Message { get; set; } = default!;
    }
}
