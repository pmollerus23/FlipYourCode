using System.Threading.Tasks;
using server.Models;
using Microsoft.AspNetCore.Http;

namespace server.Services
{
    public interface IRagService
    {
        Task<UpsertResult> UpsertAsync(UpsertPayload payload);
        Task<ChatResult> ChatAsync(ChatRequest request);
        Task ChatStreamAsync(ChatRequest request, HttpResponse response);
    }

    public class UpsertResult
    {
        public bool Ok { get; set; }
        public int Upserted { get; set; }
        public string? Error { get; set; }
    }

    public class ChatResult
    {
        public bool Ok { get; set; }
        public string? Response { get; set; }
        public string? Error { get; set; }
    }
}
