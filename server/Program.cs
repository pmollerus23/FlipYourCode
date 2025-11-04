using server.Extensions;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.HttpOverrides;
using server.Services;

var builder = WebApplication.CreateBuilder(args);

// Configure JSON options
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNameCaseInsensitive = true;
});

// Add controllers
builder.Services.AddControllers();

// Add application services using extension methods
builder.Services.AddApplicationServices(builder.Configuration);
builder.Services.AddAuthenticationAndAuthorization(builder.Configuration);
builder.Services.AddCorsPolicy(builder.Configuration);
builder.Services.AddRateLimiter(_ => _
    .AddPolicy("contact-limit", http =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: http.Connection.RemoteIpAddress?.ToString() ?? "anon",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5, // 5 requests
                Window = TimeSpan.FromMinutes(10),
                QueueLimit = 0
            }))
);

builder.Services.AddSingleton<IEmailSender, PostmarkEmailSender>();

// Add logging
builder.Services.AddLogging();

var app = builder.Build();

app.UseForwardedHeaders(new ForwardedHeadersOptions {
    ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto
});

// Configure middleware pipeline
app.UseCors(CorsExtensions.CorsPolicyName);
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

// Map controllers
app.MapGet("/api/health", () => Results.Ok(new { ok = true }));
app.MapGet("/api/", () => Results.Text("200"));

app.MapControllers();

app.Run();
