using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using System.Text.Json;
using server.Models;
using server.Services;

namespace server.Controllers
{
    [ApiController]
    [Route("api/profile")]
    [Authorize]
    public class Auth0ProfileController : ControllerBase
    {
        private readonly IAuth0ManagementService _auth0ManagementService;
        private readonly ILogger<Auth0ProfileController> _logger;

        public Auth0ProfileController(
            IAuth0ManagementService auth0ManagementService,
            ILogger<Auth0ProfileController> logger)
        {
            _auth0ManagementService = auth0ManagementService;
            _logger = logger;
        }

        // GET: api/auth0/profile
        [HttpGet]
        public async Task<ActionResult<Auth0UserProfileResponse>> GetProfile()
        {
            try
            {
                var userId = GetUserIdFromClaims();
                if (string.IsNullOrEmpty(userId))
                {
                    _logger.LogWarning("User ID not found in token. Available claims: {Claims}", 
                        string.Join(", ", User.Claims.Select(c => $"{c.Type}:{c.Value}")));
                    return Unauthorized("User ID not found in token");
                }

                var auth0User = await _auth0ManagementService.GetUserAsync(userId);
                if (auth0User == null)
                {
                    return NotFound("User not found in Auth0");
                }

                // Update last login
                await UpdateLastLoginAsync(userId);

                // Get updated user data after login count increment
                var updatedAuth0User = await _auth0ManagementService.GetUserAsync(userId);
                if (updatedAuth0User == null)
                {
                    return NotFound("User not found in Auth0 after update");
                }

                return Ok(MapAuth0UserToResponse(updatedAuth0User));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving user profile from Auth0");
                return StatusCode(500, "Internal server error");
            }
        }

        // PUT: api/auth0/profile
        [HttpPut]
        public async Task<ActionResult<Auth0UserProfileResponse>> UpdateProfile([FromBody] Auth0UserProfileRequest request)
        {
            try
            {
                var userId = GetUserIdFromClaims();
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized("User ID not found in token");
                }

                // Get current user to preserve existing metadata
                var currentUser = await _auth0ManagementService.GetUserAsync(userId);
                if (currentUser == null)
                {
                    return NotFound("User not found in Auth0");
                }

                // Create updated user metadata
                var userMetadata = new Auth0UserMetadata
                {
                    DisplayName = request.DisplayName,
                    FirstName = request.FirstName,
                    LastName = request.LastName,
                    Bio = request.Bio,
                    Location = request.Location,
                    WebsiteUrl = request.WebsiteUrl,
                    LinkedinUrl = request.LinkedinUrl,
                    GithubUrl = request.GithubUrl,
                    TwitterUrl = request.TwitterUrl,
                    Phone = request.Phone,
                    Timezone = request.Timezone,
                    Locale = request.Locale,
                    ProfileUpdatedAt = DateTime.UtcNow
                };

                var updatedUser = await _auth0ManagementService.UpdateUserMetadataAsync(userId, userMetadata);
                return Ok(MapAuth0UserToResponse(updatedUser));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error updating user profile in Auth0");
                return StatusCode(500, "Internal server error");
            }
        }

        // POST: api/auth0/profile/sync
        [HttpPost("sync")]
        public async Task<ActionResult<Auth0UserProfileResponse>> SyncProfile()
        {
            try
            {
                var userId = GetUserIdFromClaims();
                if (string.IsNullOrEmpty(userId))
                {
                    return Unauthorized("User ID not found in token");
                }

                var auth0User = await _auth0ManagementService.GetUserAsync(userId);
                if (auth0User == null)
                {
                    return NotFound("User not found in Auth0");
                }

                // Initialize metadata if it doesn't exist
                if (auth0User.UserMetadata == null)
                {
                    var initialMetadata = new Auth0UserMetadata
                    {
                        DisplayName = GetNameFromClaims(),
                        FirstName = GetGivenNameFromClaims(),
                        LastName = GetFamilyNameFromClaims(),
                        Locale = GetLocaleFromClaims(),
                        ProfileUpdatedAt = DateTime.UtcNow
                    };

                    auth0User = await _auth0ManagementService.UpdateUserMetadataAsync(userId, initialMetadata);
                }

                // Update last login
                await UpdateLastLoginAsync(userId);

                return Ok(MapAuth0UserToResponse(auth0User));
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error syncing profile with Auth0");
                return StatusCode(500, "Internal server error");
            }
        }

        #region Private Helper Methods

        private async Task UpdateLastLoginAsync(string userId)
        {
            try
            {
                var currentUser = await _auth0ManagementService.GetUserAsync(userId);
                if (currentUser == null) return;

                // Get existing app metadata or create new
                var appMetadata = new Auth0AppMetadata();
                if (currentUser?.AppMetadata != null)
                {
                    var appMetadataJson = JsonSerializer.Serialize(currentUser.AppMetadata);
                    appMetadata = JsonSerializer.Deserialize<Auth0AppMetadata>(appMetadataJson) ?? new Auth0AppMetadata();
                }

                appMetadata.LastLoginAt = DateTime.UtcNow;
                appMetadata.LoginCount++;
                appMetadata.AppMetadataUpdatedAt = DateTime.UtcNow;

                await _auth0ManagementService.UpdateUserAppMetadataAsync(userId, appMetadata);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to update last login for user {UserId}", userId);
                // Don't throw - this is not critical
            }
        }

        private string? GetUserIdFromClaims()
        {
            // Try multiple possible claim types for user ID
            return User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? 
                   User.FindFirst("sub")?.Value ??
                   User.FindFirst("user_id")?.Value ??
                   User.FindFirst("https://schemas.auth0.com/user_id")?.Value ??
                   User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier")?.Value;
        }

        private string? GetEmailFromClaims()
        {
            return User.FindFirst(ClaimTypes.Email)?.Value ?? 
                   User.FindFirst("email")?.Value ??
                   User.FindFirst("https://schemas.auth0.com/email")?.Value ??
                   User.FindFirst("http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress")?.Value;
        }

        private string? GetNameFromClaims()
        {
            return User.FindFirst(ClaimTypes.Name)?.Value ?? 
                   User.FindFirst("name")?.Value ??
                   User.FindFirst("https://schemas.auth0.com/name")?.Value;
        }

        private string? GetGivenNameFromClaims()
        {
            return User.FindFirst(ClaimTypes.GivenName)?.Value ?? 
                   User.FindFirst("given_name")?.Value ??
                   User.FindFirst("https://schemas.auth0.com/given_name")?.Value;
        }

        private string? GetFamilyNameFromClaims()
        {
            return User.FindFirst(ClaimTypes.Surname)?.Value ?? 
                   User.FindFirst("family_name")?.Value ??
                   User.FindFirst("https://schemas.auth0.com/family_name")?.Value;
        }

        private string? GetNicknameFromClaims()
        {
            return User.FindFirst("nickname")?.Value ??
                   User.FindFirst("https://schemas.auth0.com/nickname")?.Value;
        }

        private string? GetPictureFromClaims()
        {
            return User.FindFirst("picture")?.Value ??
                   User.FindFirst("https://schemas.auth0.com/picture")?.Value;
        }

        private string? GetLocaleFromClaims()
        {
            return User.FindFirst("locale")?.Value ??
                   User.FindFirst("https://schemas.auth0.com/locale")?.Value;
        }

        private bool IsEmailVerifiedFromClaims()
        {
            var emailVerified = User.FindFirst("email_verified")?.Value ??
                               User.FindFirst("https://schemas.auth0.com/email_verified")?.Value;
            return emailVerified?.ToLower() == "true";
        }

        private Auth0UserProfileResponse MapAuth0UserToResponse(Auth0.ManagementApi.Models.User auth0User)
        {
            // Parse user metadata
            var userMetadata = new Auth0UserMetadata();
            if (auth0User?.UserMetadata != null)
            {
                var userMetadataJson = JsonSerializer.Serialize(auth0User.UserMetadata);
                userMetadata = JsonSerializer.Deserialize<Auth0UserMetadata>(userMetadataJson) ?? new Auth0UserMetadata();
            }

            // Parse app metadata
            var appMetadata = new Auth0AppMetadata();
            if (auth0User?.AppMetadata != null)
            {
                var appMetadataJson = JsonSerializer.Serialize(auth0User.AppMetadata);
                appMetadata = JsonSerializer.Deserialize<Auth0AppMetadata>(appMetadataJson) ?? new Auth0AppMetadata();
            }

            return new Auth0UserProfileResponse
            {
                UserId = auth0User.UserId,
                Email = auth0User.Email ?? GetEmailFromClaims() ?? "",
                DisplayName = userMetadata.DisplayName ?? auth0User.FullName,
                FirstName = userMetadata.FirstName ?? auth0User.FirstName,
                LastName = userMetadata.LastName ?? auth0User.LastName,
                Nickname = auth0User.NickName,
                Bio = userMetadata.Bio,
                Location = userMetadata.Location,
                WebsiteUrl = userMetadata.WebsiteUrl,
                LinkedinUrl = userMetadata.LinkedinUrl,
                GithubUrl = userMetadata.GithubUrl,
                TwitterUrl = userMetadata.TwitterUrl,
                ProfilePictureUrl = auth0User.Picture,
                Phone = userMetadata.Phone,
                Timezone = userMetadata.Timezone,
                Locale = userMetadata.Locale ?? auth0User.Locale,
                EmailVerified = auth0User.EmailVerified ?? IsEmailVerifiedFromClaims(),
                IsActive = appMetadata.IsActive,
                CreatedAt = auth0User.CreatedAt,
                UpdatedAt = userMetadata.ProfileUpdatedAt ?? auth0User.UpdatedAt,
                LastLoginAt = appMetadata.LastLoginAt ?? auth0User.LastLogin,
                LoginCount = appMetadata.LoginCount
            };
        }

        #endregion
    }
}