namespace server.Controllers;

using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Npgsql;
using Services;
using Models;

[ApiController]
[Route("api/[controller]")]
public sealed class ContactController : ControllerBase
{
    private readonly NpgsqlDataSource _db;
    private readonly IEmailSender _email;
    private readonly IConfiguration _cfg;

    public ContactController(NpgsqlDataSource db, IEmailSender email, IConfiguration cfg)
    {
        _db = db; _email = email; _cfg = cfg;
    }

    [HttpPost]
    [EnableRateLimiting("contact-limit")]
    public async Task<IActionResult> Post([FromBody] ContactRequest req)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        // create thread + first message
        Guid threadId;
        await using (var conn = await _db.OpenConnectionAsync())
        await using (var tx = await conn.BeginTransactionAsync())
        {
            await using (var cmd = conn.CreateCommand())
            {
                cmd.CommandText = @"INSERT INTO message_threads (subject, guest_email, guest_name)
                                    VALUES ($1,$2,$3) RETURNING thread_id";
                cmd.Parameters.AddWithValue(req.Subject);
                cmd.Parameters.AddWithValue(req.Email);
                cmd.Parameters.AddWithValue((object?)req.Name ?? DBNull.Value);
                threadId = (Guid)await cmd.ExecuteScalarAsync();
            }
            await using (var cmd = conn.CreateCommand())
            {
                cmd.CommandText = @"INSERT INTO messages (thread_id, direction, body)
                                    VALUES ($1,'guest_to_me',$2)";
                cmd.Parameters.AddWithValue(threadId);
                cmd.Parameters.AddWithValue(req.Message);
                await cmd.ExecuteNonQueryAsync();
            }
            await tx.CommitAsync();
        }

        // notify you
        var toYou = _cfg["Email:FromAddress"] ?? "hi@yourdomain.com";
        var html = $@"
          <p>New message from {System.Net.WebUtility.HtmlEncode(req.Name ?? "Guest")} ({System.Net.WebUtility.HtmlEncode(req.Email)})</p>
          <p><b>Subject:</b> {System.Net.WebUtility.HtmlEncode(req.Subject)}</p>
          <pre style=""font-family:ui-monospace,mono"">{System.Net.WebUtility.HtmlEncode(req.Message)}</pre>";
        await _email.SendAsync(toYou, "Phil", $"New inquiry: {req.Subject}", html, replyTo: req.Email);

        return Ok(new { ok = true, threadId });
    }
}
