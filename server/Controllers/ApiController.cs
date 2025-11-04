using System.Linq;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using server.Models;

namespace server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestController : ControllerBase
    {
        [HttpGet("public")]
        public IActionResult Public()
        {
            return Ok(new
            {
                Message = "Hello from a public endpoint! You don't need to be authenticated to see this."
            });
        }

        [HttpGet("private")]
        [Authorize]
        public IActionResult Private()
        {
            return Ok(new
            {
                Message = "Hello from a private endpoint! You need to be authenticated to see this."
            });
        }

        [HttpGet("private-scoped")]
        [Authorize("read:messages")]
        public IActionResult Scoped()
        {
            return Ok(new
            {
                Message = "Hello from a private endpoint! You need to be authenticated and have a scope of read:messages to see this."
            });
        }

        // [HttpPost("contact")]
        // public async Task<IActionResult> Contact([FromBody] ContactRequest request)
        // {
        //     if (!ModelState.IsValid)
        //     {
        //         return BadRequest(ModelState);
        //     }
        //
        //     try
        //     {
        //         // TODO: Implement your email sending logic here
        //         // This could be SendGrid, SMTP, or any other email service
        //         
        //         // For now, just log the contact request
        //         Console.WriteLine($"Contact request from {request.Name} ({request.Email}):");
        //         Console.WriteLine($"Phone: {request.Email ?? "Not provided"}");
        //         Console.WriteLine($"Message: {request.Message}");
        //         
        //         // Simulate email sending delay
        //         await Task.Delay(1000);
        //         
        //         return Ok(new { message = "Contact request received successfully" });
        //     }
        //     catch (Exception ex)
        //     {
        //         Console.WriteLine($"Error processing contact request: {ex.Message}");
        //         return StatusCode(500, new { message = "An error occurred while processing your request" });
        //     }
        // }

        // This is a helper action. It allows you to easily view all the claims of the token.
        [HttpGet("claims")]
        public IActionResult Claims()
        {
            return Ok(User.Claims.Select(c =>
                new
                {
                    c.Type,
                    c.Value
                }));
        }
    }
}