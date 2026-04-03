using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using POCBackendAPI.Constants;
using POCBackendAPI.Data;
using POCBackendAPI.Models;
using POCBackendAPI.Models.DTOs;
using POCBackendAPI.Services.Interfaces;

namespace POCBackendAPI.Services
{
    public class AuthenticationService : IAuthenticationService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<AuthenticationService> _logger;

        public AuthenticationService(ApplicationDbContext context, ILogger<AuthenticationService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async System.Threading.Tasks.Task<AuthResponse> RegisterAsync(RegisterRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
                {
                    return new AuthResponse { Success = false, Message = "Username, Email, and Password are required." };
                }

                var existingUser = _context.Users.FirstOrDefault(u => u.Username == request.Username || u.Email == request.Email);
                if (existingUser != null)
                {
                    return new AuthResponse { Success = false, Message = "Username or Email already exists." };
                }

                var user = new User
                {
                    Username = request.Username,
                    Email = request.Email,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
                    Role = request.Role ?? AppConstants.Roles.User,
                    IsActive = true,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Users.Add(user);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"User {request.Username} registered successfully.");

                return new AuthResponse
                {
                    Success = true,
                    Message = "User registered successfully.",
                    User = new UserDto
                    {
                        Id = user.Id,
                        Username = user.Username,
                        Email = user.Email,
                        Role = user.Role
                    }
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Registration error: {ex.Message} | Inner: {ex.InnerException?.Message}");
                return new AuthResponse { Success = false, Message = $"Registration failed: {ex.InnerException?.Message ?? ex.Message}" };
            }
        }

        public async System.Threading.Tasks.Task<AuthResponse> LoginAsync(LoginRequest request)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
                {
                    return new AuthResponse { Success = false, Message = "Username and Password are required." };
                }

                var user = _context.Users.FirstOrDefault(u => u.Username == request.Username && u.IsActive);
                if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
                {
                    _logger.LogWarning($"Login attempt failed for username: {request.Username}");
                    return new AuthResponse { Success = false, Message = "Invalid username or password." };
                }

                var token = GenerateJwtToken(user);

                _logger.LogInformation($"User {request.Username} logged in successfully.");

                return new AuthResponse
                {
                    Success = true,
                    Message = "Login successful.",
                    Token = token,
                    User = new UserDto
                    {
                        Id = user.Id,
                        Username = user.Username,
                        Email = user.Email,
                        Role = user.Role
                    }
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Login error: {ex.Message} | Inner: {ex.InnerException?.Message}");
                return new AuthResponse { Success = false, Message = $"Login failed: {ex.InnerException?.Message ?? ex.Message}" };
            }
        }

        public string GenerateJwtToken(User user)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(AppConstants.JwtSecret));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.Username),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var token = new JwtSecurityToken(
                issuer: AppConstants.JwtIssuer,
                audience: AppConstants.JwtAudience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(AppConstants.JwtExpirationMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}
