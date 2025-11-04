using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using server.Services;
using server.Models;
// using System.Text.Json;
// using System.Text;

namespace server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RagController : ControllerBase
{
    private readonly IRagService _ragService;

    public RagController(IRagService ragService)
    {
        _ragService = ragService;
    }

    [HttpPost("upsert")]
    [Authorize(Policy = "admin:access")]
    public async Task<IActionResult> Upsert([FromBody] UpsertPayload payload)
    {
        var result = await _ragService.UpsertAsync(payload);
        if (!result.Ok)
            return BadRequest(result);
        return Ok(result);
    }

    [HttpPost("chat")]
    public async Task<IActionResult> Chat([FromBody] ChatRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Question))
            return BadRequest(new { error = "question required" });

        try
        {
            // Set up SSE response
            Response.Headers.Append("Content-Type", "text/event-stream");
            Response.Headers.Append("Cache-Control", "no-cache");
            Response.Headers.Append("X-Accel-Buffering", "no");

            await _ragService.ChatStreamAsync(request, Response);
            return new EmptyResult();
        }
        catch (Exception ex)
        {
            return Problem($"Chat error: {ex.Message}", statusCode: 500);
        }
    }
}