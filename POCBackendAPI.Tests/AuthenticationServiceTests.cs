using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using POCBackendAPI.Data;
using POCBackendAPI.Models;
using POCBackendAPI.Models.DTOs;
using POCBackendAPI.Services;
using POCBackendAPI.Constants;
using Xunit;

namespace POCBackendAPI.Tests
{
    public class AuthenticationServiceTests
    {
        private readonly DbContextOptions<ApplicationDbContext> _dbOptions;
        private readonly Mock<ILogger<AuthenticationService>> _mockLogger;

        public AuthenticationServiceTests()
        {
            _dbOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;
            _mockLogger = new Mock<ILogger<AuthenticationService>>();
        }

        [Fact]
        public async System.Threading.Tasks.Task RegisterAsync_ShouldCreateUser_WhenValidRequest()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            var service = new AuthenticationService(context, _mockLogger.Object);
            var request = new RegisterRequest
            {
                Username = "testuser",
                Email = "test@example.com",
                Password = "Password123",
                Role = AppConstants.Roles.User
            };

            // Act
            var result = await service.RegisterAsync(request);

            // Assert
            Assert.True(result.Success);
            Assert.NotNull(result.User);
            Assert.Equal("testuser", result.User.Username);
            Assert.Single(context.Users);
        }

        [Fact]
        public async System.Threading.Tasks.Task RegisterAsync_ShouldFail_WhenUsernameExists()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            context.Users.Add(new User { Username = "existing", Email = "old@ex.com", PasswordHash = "...", Role = "User" });
            context.SaveChanges();

            var service = new AuthenticationService(context, _mockLogger.Object);
            var request = new RegisterRequest { Username = "existing", Email = "new@ex.com", Password = "Pwd" };

            // Act
            var result = await service.RegisterAsync(request);

            // Assert
            Assert.False(result.Success);
            Assert.Equal("Username or Email already exists.", result.Message);
        }

        [Fact]
        public async System.Threading.Tasks.Task LoginAsync_ShouldReturnToken_WhenCredentialsValid()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            var password = "StrongPassword123";
            var passwordHash = BCrypt.Net.BCrypt.HashPassword(password);
            var user = new User 
            { 
                Username = "loginuser", 
                Email = "login@ex.com", 
                PasswordHash = passwordHash, 
                Role = "Admin", 
                IsActive = true 
            };
            context.Users.Add(user);
            context.SaveChanges();

            var service = new AuthenticationService(context, _mockLogger.Object);
            var request = new LoginRequest { Username = "loginuser", Password = password };

            // Act
            var result = await service.LoginAsync(request);

            // Assert
            Assert.True(result.Success);
            Assert.NotNull(result.Token);
            Assert.Equal("Admin", result.User.Role);
        }

        [Fact]
        public async System.Threading.Tasks.Task LoginAsync_ShouldFail_WhenPasswordIncorrect()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            context.Users.Add(new User { Username = "wrongpwd", PasswordHash = BCrypt.Net.BCrypt.HashPassword("correct"), IsActive = true, Role = "User", Email = "w@e.com" });
            context.SaveChanges();

            var service = new AuthenticationService(context, _mockLogger.Object);
            var request = new LoginRequest { Username = "wrongpwd", Password = "incorrect" };

            // Act
            var result = await service.LoginAsync(request);

            // Assert
            Assert.False(result.Success);
            Assert.Equal("Invalid username or password.", result.Message);
        }
    }
}
