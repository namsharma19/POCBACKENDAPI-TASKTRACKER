using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using Moq;
using POCBackendAPI.Data;
using POCBackendAPI.Models;
using POCBackendAPI.Models.DTOs;
using POCBackendAPI.Services;
using POCBackendAPI.Constants;
using Xunit;
using Task = POCBackendAPI.Models.Task;

namespace POCBackendAPI.Tests
{
    public class TaskServiceTests
    {
        private readonly DbContextOptions<ApplicationDbContext> _dbOptions;
        private readonly Mock<ILogger<TaskService>> _mockLogger;

        public TaskServiceTests()
        {
            _dbOptions = new DbContextOptionsBuilder<ApplicationDbContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;
            _mockLogger = new Mock<ILogger<TaskService>>();
        }

        [Fact]
        public async System.Threading.Tasks.Task GetAllTasksAsync_ShouldReturnAll()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            var user = new User { Id = 1, Username = "u1", Email = "e1@test.com", PasswordHash = "..", Role = "User" };
            context.Users.Add(user);
            context.Tasks.Add(new Task { Title = "T1", Description = "D1", CreatedById = 1 });
            context.Tasks.Add(new Task { Title = "T2", Description = "D2", CreatedById = 1 });
            context.SaveChanges();

            var service = new TaskService(context, _mockLogger.Object);

            // Act
            var result = await service.GetAllTasksAsync();

            // Assert
            Assert.Equal(2, result.Count());
        }

        [Fact]
        public async System.Threading.Tasks.Task CreateTaskAsync_ShouldCreateTaskAndLog()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            var service = new TaskService(context, _mockLogger.Object);
            var dto = new TaskDto { Title = "New Task", Priority = "High", Status = "Pending" };
            var userId = 123;

            // Act
            var result = await service.CreateTaskAsync(dto, userId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal("New Task", result.Title);
            Assert.Equal("High", result.Priority);
            
            // Verify activity log
            Assert.Single(context.ActivityLogs);
            Assert.Equal("Created", context.ActivityLogs.First().Action);
        }

        [Fact]
        public async System.Threading.Tasks.Task UpdateTaskStatusAsync_ShouldUpdate_WhenValidId()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            var user = new User { Id = 1, Username = "u1", Email = "e1@test.com", PasswordHash = "..", Role = "User" };
            context.Users.Add(user);
            var task = new Task { Id = 10, Title = "Fixed", Status = "Pending", CreatedById = 1 };
            context.Tasks.Add(task);
            context.SaveChanges();

            var service = new TaskService(context, _mockLogger.Object);
            var nextStatus = AppConstants.TaskStatus.InProgress;

            // Act
            var result = await service.UpdateTaskStatusAsync(10, nextStatus, 1);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(nextStatus, result.Status);
            Assert.False(result.IsCompleted);
        }

        [Fact]
        public async System.Threading.Tasks.Task DeleteTaskAsync_ShouldReturnTrue_WhenCreator()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            var userId = 5;
            var task = new Task { Id = 1, Title = "Del", CreatedById = userId };
            context.Tasks.Add(task);
            
            // Creator must exist if we are calling context.Users.FindAsync(userId) in DeleteTask
            context.Users.Add(new User { Id = userId, Role = AppConstants.Roles.User, Email = "test@ex.com", PasswordHash="..", Username="u1" });
            context.SaveChanges();

            var service = new TaskService(context, _mockLogger.Object);

            // Act
            var result = await service.DeleteTaskAsync(1, userId);

            // Assert
            Assert.True(result);
            Assert.Empty(context.Tasks);
            Assert.Equal("Deleted", context.ActivityLogs.First().Action);
        }

        [Fact]
        public async System.Threading.Tasks.Task AssignTaskAsync_ShouldUpdate_WhenAdmin()
        {
            // Arrange
            using var context = new ApplicationDbContext(_dbOptions);
            var adminId = 1;
            var targetUserId = 2;
            var creatorId = 3;
            context.Users.Add(new User { Id = adminId, Role = AppConstants.Roles.Admin, Username = "adm", Email = "a@a.com", PasswordHash=".." });
            context.Users.Add(new User { Id = targetUserId, Username = "target", Email = "t@t.com", PasswordHash=".." });
            context.Users.Add(new User { Id = creatorId, Username = "creator", Email = "c@c.com", PasswordHash=".." });
            context.Tasks.Add(new Task { Id = 100, Title = "Work", CreatedById = creatorId }); 
            context.SaveChanges();

            var service = new TaskService(context, _mockLogger.Object);

            // Act
            var result = await service.AssignTaskAsync(100, targetUserId, adminId);

            // Assert
            Assert.NotNull(result);
            Assert.Equal(targetUserId, result.AssignedToId);
        }
    }
}
