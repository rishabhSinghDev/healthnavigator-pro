using Microsoft.AspNetCore.Mvc;
using HealthNavigatorPro.API.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.IdentityModel.Tokens;
using System.Text;

namespace HealthNavigatorPro.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        private readonly MockDataStore _dataStore;

        public AuthController(IConfiguration configuration)
        {
            _configuration = configuration;
            _dataStore = MockDataStore.Instance;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            // Check member credentials
            var member = _dataStore.GetMemberByUsername(request.Username);
            if (member != null && member.Password == request.Password)
            {
                var token = GenerateJwtToken(member.MemberId, member.Name, "member");
                return Ok(new LoginResponse
                {
                    Token = token,
                    RefreshToken = Guid.NewGuid().ToString(),
                    Role = "member",
                    UserId = member.MemberId,
                    Name = member.Name,
                    ExpiresIn = 3600
                });
            }

            // Check provider credentials
            var provider = _dataStore.GetProviderByUsername(request.Username);
            if (provider != null && provider.Password == request.Password)
            {
                var token = GenerateJwtToken(provider.ProviderId, provider.Name, "provider");
                return Ok(new LoginResponse
                {
                    Token = token,
                    RefreshToken = Guid.NewGuid().ToString(),
                    Role = "provider",
                    UserId = provider.ProviderId,
                    Name = provider.Name,
                    ExpiresIn = 3600
                });
            }

            return Unauthorized(new { message = "Invalid username or password" });
        }

        private string GenerateJwtToken(string userId, string name, string role)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"] ?? "your-secret-key-here-min-32-characters-long"));
            var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId),
                new Claim(ClaimTypes.Name, name),
                new Claim(ClaimTypes.Role, role),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.UtcNow.AddHours(1),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }

    public class LoginRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class LoginResponse
    {
        public string Token { get; set; } = string.Empty;
        public string RefreshToken { get; set; } = string.Empty;
        public string Role { get; set; } = string.Empty;
        public string UserId { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public int ExpiresIn { get; set; }
    }
}
