using System.Threading.Tasks;
using server.Models;
using server.Models.Entities;
using server.Data;
using OpenAI.Embeddings;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Pgvector;

namespace server.Services
{
    public class RagService : IRagService
    {
        private readonly PortfolioDbContext _context;
        private readonly EmbeddingClient _embeddingClient;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ChatConfig _chatConfig;
        private readonly IConfiguration _configuration;

        public RagService(
            PortfolioDbContext context,
            EmbeddingClient embeddingClient,
            IHttpClientFactory httpClientFactory,
            ChatConfig chatConfig,
            IConfiguration configuration)
        {
            _context = context;
            _embeddingClient = embeddingClient;
            _httpClientFactory = httpClientFactory;
            _chatConfig = chatConfig;
            _configuration = configuration;
        }

        public async Task<UpsertResult> UpsertAsync(UpsertPayload payload)
        {
            if (payload.Docs == null || payload.Docs.Count == 0)
                return new UpsertResult { Ok = false, Error = "No docs provided" };

            var allTexts = payload.Docs.SelectMany(d => d.Chunks).ToArray();
            if (allTexts.Length == 0)
                return new UpsertResult { Ok = false, Error = "No chunks provided" };

            try
            {
                using var transaction = await _context.Database.BeginTransactionAsync();

                try
                {
                    int totalChunks = 0;
                    foreach (var doc in payload.Docs)
                    {
                        foreach (var chunk in doc.Chunks)
                        {
                            var emb = await _embeddingClient.GenerateEmbeddingAsync(chunk);
                            var vector = new Vector(emb.Value.ToFloats().ToArray());

                            // Check if chunk already exists
                            var existingChunk = await _context.ProfileChunks
                                .FirstOrDefaultAsync(pc => pc.DocId == doc.DocId && pc.ContentMd == chunk);

                            if (existingChunk == null)
                            {
                                var profileChunk = new ProfileChunk
                                {
                                    DocId = doc.DocId,
                                    Author = "phil",
                                    Section = doc.Section ?? "",
                                    ContentMd = chunk,
                                    Embedding = vector,
                                    CreatedAt = DateTime.UtcNow
                                };

                                _context.ProfileChunks.Add(profileChunk);
                                totalChunks++;
                            }
                        }
                    }

                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    return new UpsertResult { Ok = true, Upserted = totalChunks };
                }
                catch
                {
                    await transaction.RollbackAsync();
                    throw;
                }
            }
            catch (Exception ex)
            {
                return new UpsertResult { Ok = false, Error = ex.Message };
            }
        }

        public async Task<ChatResult> ChatAsync(ChatRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Question))
                return new ChatResult { Ok = false, Error = "Question required" };

            try
            {
                // 1) Embed the user question
                var qEmb = await _embeddingClient.GenerateEmbeddingAsync(request.Question);
                var queryVector = new Vector(qEmb.Value.ToFloats().ToArray());

                // 2) Retrieve similar chunks using EF Core with raw SQL for vector operations
                var chunks = await _context.ProfileChunks
                    .FromSqlRaw(@"
                        SELECT * FROM profile_chunks 
                        WHERE section <> 'private' 
                        ORDER BY embedding <=> {0}
                        LIMIT 6", queryVector)
                    .Select(pc => pc.ContentMd)
                    .ToListAsync();

                var context = string.Join("\n\n---\n\n", chunks);

                // 3) Generate simple response (non-streaming)
                var response = "Chat functionality available via streaming endpoint";
                return new ChatResult { Ok = true, Response = response };
            }
            catch (Exception ex)
            {
                return new ChatResult { Ok = false, Error = ex.Message };
            }
        }

        public async Task ChatStreamAsync(ChatRequest request, HttpResponse response)
        {
            if (string.IsNullOrWhiteSpace(request.Question))
                throw new ArgumentException("Question required");

            // 1) Embed the user question
            var qEmb = await _embeddingClient.GenerateEmbeddingAsync(request.Question);
            var queryVector = new Vector(qEmb.Value.ToFloats().ToArray());

            // 2) Retrieve similar chunks using EF Core with raw SQL for vector operations
            var chunks = await _context.ProfileChunks
                .FromSqlRaw(@"
                    SELECT * FROM profile_chunks 
                    WHERE section <> 'private' 
                    ORDER BY embedding <=> {0}
                    LIMIT 6", queryVector)
                .Select(pc => pc.ContentMd)
                .ToListAsync();

            var context = string.Join("\n\n---\n\n", chunks);

            // 3) Stream response from OpenAI
            await StreamOpenAIResponseAsync(request, context, response);
        }

        private async Task StreamOpenAIResponseAsync(ChatRequest request, string context, HttpResponse response)
        {
            var openAiKey = _configuration["OpenAI:ApiKey"]
                ?? Environment.GetEnvironmentVariable("OPENAI_API_KEY");
            
            if (string.IsNullOrEmpty(openAiKey))
                throw new InvalidOperationException("OPENAI_API_KEY not set");

            var client = _httpClientFactory.CreateClient("OpenAI");
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", openAiKey);

            var system = $"""
                You are "Virtual Phil", a concise assistant answering questions about Phil's professional background.
                Use ONLY the provided CONTEXT. If the info isn't in context, say you don't have it.
                Prefer bullet points and concrete facts. Be casual and conversational, but also professional.
                Recruiter mode: {(string.Equals(request.Role, "recruiter", StringComparison.OrdinalIgnoreCase)
                                  ? "on — emphasize impact, team fit, and role alignment."
                                  : "off")}
                """;
            var user = $"CONTEXT:\n{context}\n\nUSER QUESTION:\n{request.Question}";

            var payload = new
            {
                model = _chatConfig.Model,
                stream = true,
                messages = new object[]
                {
                    new { role = "system", content = system },
                    new { role = "user", content = user }
                }
            };

            using var reqMsg = new HttpRequestMessage(HttpMethod.Post, "chat/completions")
            {
                Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json")
            };

            var resMsg = await client.SendAsync(reqMsg, HttpCompletionOption.ResponseHeadersRead);
            if (!resMsg.IsSuccessStatusCode)
            {
                var err = await resMsg.Content.ReadAsStringAsync();
                throw new Exception($"OpenAI error: {resMsg.StatusCode} {err}");
            }

            await using var stream = await resMsg.Content.ReadAsStreamAsync();
            using var reader = new StreamReader(stream);

            while (!reader.EndOfStream)
            {
                var line = await reader.ReadLineAsync();
                if (line is null) break;
                if (!line.StartsWith("data: ")) continue;

                var json = line[6..];
                if (json == "" || json == "[DONE]") continue;

                try
                {
                    using var doc = JsonDocument.Parse(json);
                    var root = doc.RootElement;
                    
                    if (root.TryGetProperty("choices", out var choices) && choices.GetArrayLength() > 0)
                    {
                        var choice = choices[0];
                        if (choice.TryGetProperty("delta", out var delta) && 
                            delta.TryGetProperty("content", out var content))
                        {
                            var deltaText = content.GetString();
                            if (!string.IsNullOrEmpty(deltaText))
                            {
                                await response.WriteAsync("data: " + JsonSerializer.Serialize(new { delta = deltaText }) + "\n\n");
                                await response.Body.FlushAsync();
                            }
                        }
                    }
                }
                catch
                {
                    // ignore malformed lines to keep stream alive
                }
            }

            await response.WriteAsync("data: {\"done\": true}\n\n");
            await response.Body.FlushAsync();
        }
    }
}
