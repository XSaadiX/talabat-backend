namespace Talabat.API.Common;

public class JwtSettings
{
    public string Key { get; set; } = string.Empty;      // secret signing key, at least 32 characters
    public string Issuer { get; set; } = string.Empty;   // who created the token (this API)
    public string Audience { get; set; } = string.Empty; // who the token is for (the React app)
    public int ExpiryMinutes { get; set; } = 120;
}
