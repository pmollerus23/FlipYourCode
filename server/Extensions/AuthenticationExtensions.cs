using Microsoft.IdentityModel.Tokens;
using Microsoft.AspNetCore.Authorization;

namespace server.Extensions
{
    public static class AuthenticationExtensions
    {
        public static IServiceCollection AddAuthenticationAndAuthorization(this IServiceCollection services, IConfiguration configuration)
        {
            // Auth0 JWT Bearer
            services.AddAuthentication("Bearer")
                .AddJwtBearer("Bearer", options =>
                {
                    options.Authority = $"https://{configuration["Auth0:Domain"]}/";
                    options.Audience = configuration["Auth0:Audience"];
                    options.TokenValidationParameters = new TokenValidationParameters
                    {
                        ValidateIssuer = true,
                        ValidIssuer = $"https://{configuration["Auth0:Domain"]}/",
                        ValidateAudience = true,
                        ValidateLifetime = true,
                        ClockSkew = TimeSpan.FromMinutes(5)
                    };
                });

            // Authorization policies
            services.AddAuthorization(options =>
            {
                options.AddPolicy("read:ping", policy =>
                    policy.RequireAssertion(ctx =>
                        ctx.User.HasClaim(c => c.Type == "scope" &&
                                               c.Value.Split(' ').Contains("read:ping"))));
                
                options.AddPolicy("read:messages", policy =>
                    policy.RequireAssertion(ctx =>
                        ctx.User.HasClaim(c => c.Type == "scope" &&
                                               c.Value.Split(' ').Contains("read:messages"))));
                
                options.AddPolicy("admin:access", policy =>
                    policy.RequireAssertion(ctx =>
                    {
                        var user = ctx.User;
                        
                        // Check if admin:access exists in scope claim
                        var hasScopeAdmin = user.HasClaim(c => c.Type == "scope" &&
                                                             c.Value.Split(' ').Contains("admin:access"));
                        
                        // Check if admin:access exists in permissions claim
                        var hasPermissionAdmin = user.HasClaim(c => c.Type == "permissions" &&
                                                                  c.Value == "admin:access");
                        
                        return hasScopeAdmin || hasPermissionAdmin;
                    }));
            });

            return services;
        }
    }
}
