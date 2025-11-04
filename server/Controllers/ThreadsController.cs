namespace server.Controllers;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Npgsql;
using Services;
using Models;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "admin:access")] // protect admin endpoints with specific scope
public sealed class ThreadsController : ControllerBase
{
    private readonly NpgsqlDataSource _db;
    private readonly IEmailSender _email;

    public ThreadsController(NpgsqlDataSource db, IEmailSender email)
    {
        _db = db; _email = email;
    }

    [HttpGet("debug")]
    [Authorize] // Just require authentication, not the scope
    public IActionResult Debug()
    {
        var claims = User.Claims.Select(c => new { c.Type, c.Value }).ToList();
        var scopes = User.Claims
            .Where(c => c.Type == "scope")
            .SelectMany(c => c.Value.Split(' '))
            .ToList();
        
        return Ok(new { 
            authenticated = User.Identity?.IsAuthenticated ?? false,
            claims,
            scopes,
            hasAdminScope = scopes.Contains("admin:access")
        });
    }

    [HttpGet]
    public async Task<IActionResult> List()
    {
        var rows = new List<object>();
        await using var conn = await _db.OpenConnectionAsync();
        await using var cmd = conn.CreateCommand();
        cmd.CommandText = @"SELECT thread_id, subject, guest_email, guest_name, created_at
                            FROM message_threads ORDER BY created_at DESC LIMIT 100";
        await using var r = await cmd.ExecuteReaderAsync();
        while (await r.ReadAsync())
            rows.Add(new {
                threadId = r.GetGuid(0),
                subject = r.IsDBNull(1) ? null : r.GetString(1),
                guestEmail = r.GetString(2),
                guestName = r.IsDBNull(3) ? null : r.GetString(3),
                createdAt = r.GetDateTime(4)
            });
        return Ok(rows);
    }

    [HttpGet("{id:guid}")]
    public async Task<IActionResult> Get(Guid id)
    {
        object? thread = null;
        var msgs = new List<object>();
        await using var conn = await _db.OpenConnectionAsync();

        await using (var cmd = conn.CreateCommand())
        {
            cmd.CommandText = @"SELECT thread_id, subject, guest_email, guest_name, created_at
                                FROM message_threads WHERE thread_id=$1";
            cmd.Parameters.AddWithValue(id);
            await using var r = await cmd.ExecuteReaderAsync();
            if (await r.ReadAsync())
            {
                thread = new {
                    threadId = r.GetGuid(0),
                    subject = r.IsDBNull(1) ? null : r.GetString(1),
                    guestEmail = r.GetString(2),
                    guestName = r.IsDBNull(3) ? null : r.GetString(3),
                    createdAt = r.GetDateTime(4)
                };
            }
        }
        if (thread is null) return NotFound();

        await using (var cmd = conn.CreateCommand())
        {
            cmd.CommandText = @"SELECT id, direction, body, created_at
                                FROM messages WHERE thread_id=$1 ORDER BY created_at ASC";
            cmd.Parameters.AddWithValue(id);
            await using var r = await cmd.ExecuteReaderAsync();
            while (await r.ReadAsync())
                msgs.Add(new {
                    id = r.GetInt64(0),
                    direction = r.GetString(1),
                    body = r.GetString(2),
                    createdAt = r.GetDateTime(3)
                });
        }

        return Ok(new { thread, messages = msgs });
    }

    [HttpPost("{id:guid}/reply")]
    public async Task<IActionResult> Reply(Guid id, [FromBody] ReplyRequest req, [FromServices] IConfiguration cfg)
    {
        if (!ModelState.IsValid) return ValidationProblem(ModelState);

        string guestEmail; string subject;
        await using (var conn = await _db.OpenConnectionAsync())
        await using (var cmd = conn.CreateCommand())
        {
            cmd.CommandText = @"SELECT guest_email, COALESCE(subject,'') FROM message_threads WHERE thread_id=$1";
            cmd.Parameters.AddWithValue(id);
            await using var r = await cmd.ExecuteReaderAsync();
            if (!await r.ReadAsync()) return NotFound();
            guestEmail = r.GetString(0);
            var subj = r.GetString(1);
            subject = string.IsNullOrWhiteSpace(subj) ? "Re: Your inquiry" : "Re: " + subj;
        }

        var userId = User?.FindFirst("sub")?.Value;

        await using (var conn = await _db.OpenConnectionAsync())
        await using (var cmd = conn.CreateCommand())
        {
            cmd.CommandText = @"INSERT INTO messages (thread_id, from_user_id, direction, body)
                                VALUES ($1,$2,'me_to_guest',$3)";
            cmd.Parameters.AddWithValue(id);
            cmd.Parameters.AddWithValue((object?)userId ?? DBNull.Value);
            cmd.Parameters.AddWithValue(req.Body);
            await cmd.ExecuteNonQueryAsync();
        }

        var html = $"<p>Hi,</p><p>{System.Net.WebUtility.HtmlEncode(req.Body)}</p><p>- Phil</p>";
        await _email.SendAsync(guestEmail, null, subject, html);

        return Ok(new { ok = true });
    }
}
