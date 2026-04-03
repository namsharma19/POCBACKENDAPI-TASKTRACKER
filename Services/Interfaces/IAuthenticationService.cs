using POCBackendAPI.Models;
using POCBackendAPI.Models.DTOs;

namespace POCBackendAPI.Services.Interfaces
{
    public interface IAuthenticationService
    {
        System.Threading.Tasks.Task<AuthResponse> RegisterAsync(RegisterRequest request);
        System.Threading.Tasks.Task<AuthResponse> LoginAsync(LoginRequest request);
        string GenerateJwtToken(User user);
    }
}
