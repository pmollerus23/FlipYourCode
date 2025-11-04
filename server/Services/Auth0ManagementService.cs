using Auth0.ManagementApi;
using Auth0.ManagementApi.Models;
using RestSharp;
using System.Text.Json;

namespace server.Services
{
    public interface IAuth0ManagementService
    {
        Task<User?> GetUserAsync(string userId);
        Task<User> UpdateUserMetadataAsync(string userId, object userMetadata);
        Task<User> UpdateUserAppMetadataAsync(string userId, object appMetadata);
        Task<User> UpdateUserAsync(string userId, UserUpdateRequest request);
    }

    public class Auth0ManagementService : IAuth0ManagementService
    {
        private IManagementApiClient? _managementApiClient;
        private readonly ILogger<Auth0ManagementService> _logger;
        private readonly string _domain;
        private readonly string _clientId;
        private readonly string _clientSecret;
        private string? _accessToken;
        private DateTime _tokenExpiry = DateTime.MinValue;

        public Auth0ManagementService(
            IConfiguration configuration,
            ILogger<Auth0ManagementService> logger)
        {
            _logger = logger;
            _domain = configuration["Auth0:Domain"] ?? throw new InvalidOperationException("Auth0:Domain not configured");
            _clientId = configuration["Auth0:ManagementClientId"] ?? throw new InvalidOperationException("Auth0:ManagementClientId not configured");
            _clientSecret = configuration["Auth0:ManagementClientSecret"] ?? throw new InvalidOperationException("Auth0:ManagementClientSecret not configured");
        }

        private async Task EnsureValidTokenAsync()
        {
            if (_accessToken != null && DateTime.UtcNow < _tokenExpiry.AddMinutes(-5) && _managementApiClient != null)
            {
                return;
            }

            await GetManagementApiTokenAsync();
        }

        private async Task GetManagementApiTokenAsync()
        {
            try
            {
                _logger.LogDebug("Requesting Management API token for domain: {Domain}, client: {ClientId}", _domain, _clientId);
                var client = new RestClient($"https://{_domain}");
                var request = new RestRequest("/oauth/token", Method.Post);
                
                request.AddJsonBody(new
                {
                    client_id = _clientId,
                    client_secret = _clientSecret,
                    audience = $"https://{_domain}/api/v2/",
                    grant_type = "client_credentials"
                });

                var response = await client.ExecuteAsync(request);
                
                if (!response.IsSuccessful || response.Content == null)
                {
                    _logger.LogError("Failed to get Management API token. Status: {StatusCode}, Error: {ErrorMessage}, Content: {Content}", 
                        response.StatusCode, response.ErrorMessage, response.Content);
                    throw new InvalidOperationException($"Failed to get Management API token: {response.StatusCode} - {response.ErrorMessage}");
                }

                var tokenResponse = JsonSerializer.Deserialize<JsonElement>(response.Content);
                _accessToken = tokenResponse.GetProperty("access_token").GetString();
                var expiresIn = tokenResponse.GetProperty("expires_in").GetInt32();
                _tokenExpiry = DateTime.UtcNow.AddSeconds(expiresIn);

                _managementApiClient = new ManagementApiClient(_accessToken, _domain);

                _logger.LogDebug("Successfully obtained Management API token");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error obtaining Management API token");
                throw;
            }
        }

        public async Task<User?> GetUserAsync(string userId)
        {
            try
            {
                await EnsureValidTokenAsync();
                
                if (_managementApiClient == null)
                    throw new InvalidOperationException("Management API client not initialized");
                
                var user = await _managementApiClient.Users.GetAsync(userId);
                return user;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting user {UserId} from Auth0", userId);
                throw;
            }
        }

        public async Task<User> UpdateUserMetadataAsync(string userId, object userMetadata)
        {
            try
            {
                await EnsureValidTokenAsync();
                
                if (_managementApiClient == null)
                    throw new InvalidOperationException("Management API client not initialized");
                
                var updateRequest = new UserUpdateRequest
                {
                    UserMetadata = userMetadata
                };

                var updatedUser = await _managementApiClient.Users.UpdateAsync(userId, updateRequest);
                return updatedUser;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating user metadata for {UserId}", userId);
                throw;
            }
        }

        public async Task<User> UpdateUserAppMetadataAsync(string userId, object appMetadata)
        {
            try
            {
                await EnsureValidTokenAsync();
                
                if (_managementApiClient == null)
                    throw new InvalidOperationException("Management API client not initialized");
                
                var updateRequest = new UserUpdateRequest
                {
                    AppMetadata = appMetadata
                };

                var updatedUser = await _managementApiClient.Users.UpdateAsync(userId, updateRequest);
                return updatedUser;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating app metadata for {UserId}", userId);
                throw;
            }
        }

        public async Task<User> UpdateUserAsync(string userId, UserUpdateRequest request)
        {
            try
            {
                await EnsureValidTokenAsync();
                
                if (_managementApiClient == null)
                    throw new InvalidOperationException("Management API client not initialized");
                
                var updatedUser = await _managementApiClient.Users.UpdateAsync(userId, request);
                return updatedUser;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating user {UserId}", userId);
                throw;
            }
        }
    }
}