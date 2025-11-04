namespace server.Services;

using PostmarkDotNet;

public sealed class PostmarkEmailSender : IEmailSender
{
    private readonly string _apiKey;
    private readonly string _fromEmail;
    private readonly string _fromName;

    public PostmarkEmailSender(IConfiguration cfg)
    {
        _apiKey = cfg["Email:PostmarkApiKey"] ?? throw new("Missing Postmark API key");
        _fromEmail = cfg["Email:FromAddress"] ?? throw new("Missing FromAddress");
        _fromName = cfg["Email:FromName"] ?? "Phil";
    }

    public async Task SendAsync(string toEmail, string? toName, string subject, string html, string? replyTo = null)
    {
        var client = new PostmarkClient(_apiKey);
        
        var message = new PostmarkMessage
        {
            From = $"{_fromName} <{_fromEmail}>",
            To = string.IsNullOrWhiteSpace(toName) ? toEmail : $"{toName} <{toEmail}>",
            Subject = subject,
            HtmlBody = html
        };

        if (!string.IsNullOrWhiteSpace(replyTo))
        {
            message.ReplyTo = replyTo;
        }

        var response = await client.SendMessageAsync(message);
        
        if (response.Status != PostmarkStatus.Success)
        {
            throw new Exception($"Postmark failed: {response.Status} - {response.Message}");
        }
    }
}
