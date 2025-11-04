using System.Text.Json.Serialization;

namespace server.Models
{
    // Models for Auth0 user metadata structure
    public class Auth0UserMetadata
    {
        [JsonPropertyName("display_name")]
        public string? DisplayName { get; set; }

        [JsonPropertyName("first_name")]
        public string? FirstName { get; set; }

        [JsonPropertyName("last_name")]
        public string? LastName { get; set; }

        [JsonPropertyName("bio")]
        public string? Bio { get; set; }

        [JsonPropertyName("location")]
        public string? Location { get; set; }

        [JsonPropertyName("website_url")]
        public string? WebsiteUrl { get; set; }

        [JsonPropertyName("linkedin_url")]
        public string? LinkedinUrl { get; set; }

        [JsonPropertyName("github_url")]
        public string? GithubUrl { get; set; }

        [JsonPropertyName("twitter_url")]
        public string? TwitterUrl { get; set; }

        [JsonPropertyName("phone")]
        public string? Phone { get; set; }

        [JsonPropertyName("timezone")]
        public string? Timezone { get; set; }

        [JsonPropertyName("locale")]
        public string? Locale { get; set; }

        [JsonPropertyName("profile_updated_at")]
        public DateTime? ProfileUpdatedAt { get; set; }
    }

    public class Auth0AppMetadata
    {
        [JsonPropertyName("last_login_at")]
        public DateTime? LastLoginAt { get; set; }

        [JsonPropertyName("login_count")]
        public int LoginCount { get; set; } = 0;

        [JsonPropertyName("is_active")]
        public bool IsActive { get; set; } = true;

        [JsonPropertyName("app_metadata_updated_at")]
        public DateTime? AppMetadataUpdatedAt { get; set; }
    }

    // Request/Response models for API
    public class Auth0UserProfileRequest
    {
        public string? DisplayName { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Bio { get; set; }
        public string? Location { get; set; }
        public string? WebsiteUrl { get; set; }
        public string? LinkedinUrl { get; set; }
        public string? GithubUrl { get; set; }
        public string? TwitterUrl { get; set; }
        public string? Phone { get; set; }
        public string? Timezone { get; set; }
        public string? Locale { get; set; }
    }

    public class Auth0UserProfileResponse
    {
        public string UserId { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string? DisplayName { get; set; }
        public string? FirstName { get; set; }
        public string? LastName { get; set; }
        public string? Nickname { get; set; }
        public string? Bio { get; set; }
        public string? Location { get; set; }
        public string? WebsiteUrl { get; set; }
        public string? LinkedinUrl { get; set; }
        public string? GithubUrl { get; set; }
        public string? TwitterUrl { get; set; }
        public string? ProfilePictureUrl { get; set; }
        public string? Phone { get; set; }
        public string? Timezone { get; set; }
        public string? Locale { get; set; }
        public bool EmailVerified { get; set; }
        public bool IsActive { get; set; }
        public DateTime? CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public DateTime? LastLoginAt { get; set; }
        public int LoginCount { get; set; }
    }
}