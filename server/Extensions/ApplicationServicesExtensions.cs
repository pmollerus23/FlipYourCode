using Npgsql;
using OpenAI;
using OpenAI.Embeddings;
using server.Services;
using server.Models;
using server.Data;
using Microsoft.EntityFrameworkCore;

namespace server.Extensions
{
    public static class ApplicationServicesExtensions
    {
        public static IServiceCollection AddApplicationServices(this IServiceCollection services, IConfiguration configuration)
        {
            // OpenAI HTTP client
            services.AddHttpClient("OpenAI", c =>
            {
                c.BaseAddress = new Uri("https://api.openai.com/v1/");
                c.Timeout = TimeSpan.FromMinutes(5);
            });

            // Chat configuration
            var chatModel = configuration["OpenAI:ChatModel"]
                ?? Environment.GetEnvironmentVariable("OPENAI_CHAT_MODEL")
                ?? "gpt-4o-mini";
            services.AddSingleton(new ChatConfig(chatModel));

            // Database connection
            var connString = configuration.GetConnectionString("Default")
                ?? Environment.GetEnvironmentVariable("DATABASE_URL")
                ?? throw new InvalidOperationException("No Postgres connection string found.");

            // NpgsqlDataSource for raw database connections
            services.AddSingleton<NpgsqlDataSource>(_ => NpgsqlDataSource.Create(connString));

            // Entity Framework DbContext
            services.AddDbContext<PortfolioDbContext>(options =>
                options.UseNpgsql(connString, o => o.UseVector()));

            // OpenAI clients
            var openAiKey = configuration["OpenAI:ApiKey"]
                ?? Environment.GetEnvironmentVariable("OPENAI_API_KEY")
                ?? throw new InvalidOperationException("OPENAI_API_KEY is not set.");

            services.AddSingleton(new OpenAIClient(openAiKey));
            services.AddSingleton(new EmbeddingClient("text-embedding-3-small", openAiKey));

            // Register application services
            services.AddScoped<IRagService, RagService>();
            services.AddScoped<IAuth0ManagementService, Auth0ManagementService>();

            return services;
        }
    }
}
