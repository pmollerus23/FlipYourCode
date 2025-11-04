// server/Extensions/CorsExtensions.cs
namespace server.Extensions
{
    public static class CorsExtensions
    {
        private const string PolicyName = "AppCors";

        public static IServiceCollection AddCorsPolicy(this IServiceCollection services, IConfiguration config)
        {
            // You can also read from config/env: ALLOWED_ORIGINS separated by commas
            var allowedOrigins = new[]
            {
                // --- PRODUCTION ORIGINS ---
                "https://flipyourcode.com",
                "https://www.flipyourcode.com",

                // --- LOCAL DEV ORIGINS ---
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:5174",
                "http://127.0.0.1:5174",
                "http://localhost:3000",
                "http://127.0.0.1:3000",
                "http://localhost:3001",
                "http://127.0.0.1:3001",
            };

            services.AddCors(options =>
            {
                options.AddPolicy(PolicyName, policy =>
                {
                    policy
                        .WithOrigins(allowedOrigins)
                        .AllowAnyHeader()
                        .AllowAnyMethod()
                        // include credentials only if you use cookies/session:
                        .AllowCredentials();
                        // If using Authorization header with tokens only (no cookies),
                        // remove AllowCredentials() and you can later use .AllowAnyOrigin() if desired.
                });
            });

            return services;
        }

        public static string CorsPolicyName => PolicyName;
    }
}
