namespace server.Models
{
    public sealed record ChatConfig(string Model);
    
    public class OpenAIStreamEvent
    {
        public string? Type { get; set; }
        public string? Delta { get; set; }
    }
}
