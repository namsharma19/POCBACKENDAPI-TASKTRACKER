using Microsoft.EntityFrameworkCore;
using POCBackendAPI.Constants;
using POCBackendAPI.Data;
using POCBackendAPI.Models;
using POCBackendAPI.Models.DTOs;
using POCBackendAPI.Services.Interfaces;
using Task = POCBackendAPI.Models.Task;

namespace POCBackendAPI.Services
{
    public class TaskService : ITaskService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<TaskService> _logger;

        public TaskService(ApplicationDbContext context, ILogger<TaskService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async System.Threading.Tasks.Task<IEnumerable<TaskResponse>> GetAllTasksAsync()
        {
            try
            {
                var tasks = await _context.Tasks
                    .Include(t => t.AssignedToUser)
                    .Include(t => t.CreatedByUser)
                    .ToListAsync();

                return tasks.Select(MapToTaskResponse).ToList();
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error retrieving all tasks: {ex.Message}");
                return Enumerable.Empty<TaskResponse>();
            }
        }

        public async System.Threading.Tasks.Task<IEnumerable<TaskResponse>> GetTasksByUserAsync(int userId)
        {
            try
            {
                var tasks = await _context.Tasks
                    .Where(t => t.CreatedById == userId)
                    .Include(t => t.AssignedToUser)
                    .Include(t => t.CreatedByUser)
                    .ToListAsync();

                return tasks.Select(MapToTaskResponse).ToList();
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error retrieving tasks for user {userId}: {ex.Message}");
                return Enumerable.Empty<TaskResponse>();
            }
        }

        public async System.Threading.Tasks.Task<IEnumerable<TaskResponse>> GetAssignedTasksAsync(int userId)
        {
            try
            {
                var tasks = await _context.Tasks
                    .Where(t => t.AssignedToId == userId)
                    .Include(t => t.AssignedToUser)
                    .Include(t => t.CreatedByUser)
                    .ToListAsync();

                return tasks.Select(MapToTaskResponse).ToList();
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error retrieving assigned tasks for user {userId}: {ex.Message}");
                return Enumerable.Empty<TaskResponse>();
            }
        }

        public async System.Threading.Tasks.Task<TaskResponse?> GetTaskByIdAsync(int id)
        {
            try
            {
                var task = await _context.Tasks
                    .Include(t => t.AssignedToUser)
                    .Include(t => t.CreatedByUser)
                    .FirstOrDefaultAsync(t => t.Id == id);

                return task != null ? MapToTaskResponse(task) : null;
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error retrieving task {id}: {ex.Message}");
                return null;
            }
        }

        public async System.Threading.Tasks.Task<TaskResponse> CreateTaskAsync(TaskDto taskDto, int createdById)
        {
            try
            {
                var task = new Task
                {
                    Title = taskDto.Title,
                    Description = taskDto.Description,
                    Status = taskDto.Status ?? AppConstants.TaskStatus.Pending,
                    Priority = taskDto.Priority ?? AppConstants.TaskPriority.Normal,
                    AssignedToId = taskDto.AssignedToId,
                    CreatedById = createdById,
                    DueDate = taskDto.DueDate,
                    CreatedAt = DateTime.UtcNow,
                    IsCompleted = false
                };

                _context.Tasks.Add(task);
                await _context.SaveChangesAsync();

                var activityLog = new ActivityLog
                {
                    UserId = createdById,
                    TaskId = task.Id,
                    Action = "Created",
                    Description = $"Task '{task.Title}' created",
                    EntityType = "Task",
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(activityLog);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Task {task.Id} created by user {createdById}.");

                return MapToTaskResponse(task);
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error creating task: {ex.Message}");
                throw;
            }
        }

        public async System.Threading.Tasks.Task<TaskResponse?> UpdateTaskAsync(int id, TaskDto taskDto, int userId)
        {
            try
            {
                var task = await _context.Tasks.FindAsync(id);
                if (task == null)
                    return null;

                // Only creator or admin can update
                var user = await _context.Users.FindAsync(userId);
                if (task.CreatedById != userId && user?.Role != AppConstants.Roles.Admin)
                    return null;

                task.Title = taskDto.Title ?? task.Title;
                task.Description = taskDto.Description ?? task.Description;
                task.Status = taskDto.Status ?? task.Status;
                task.Priority = taskDto.Priority ?? task.Priority;
                task.AssignedToId = taskDto.AssignedToId;
                task.DueDate = taskDto.DueDate ?? task.DueDate;
                task.UpdatedAt = DateTime.UtcNow;

                _context.Tasks.Update(task);
                await _context.SaveChangesAsync();

                var activityLog = new ActivityLog
                {
                    UserId = userId,
                    TaskId = task.Id,
                    Action = "Updated",
                    Description = $"Task '{task.Title}' updated",
                    EntityType = "Task",
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(activityLog);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Task {id} updated by user {userId}.");

                var updatedTask = await _context.Tasks
                    .Include(t => t.AssignedToUser)
                    .Include(t => t.CreatedByUser)
                    .FirstOrDefaultAsync(t => t.Id == id);

                return updatedTask != null ? MapToTaskResponse(updatedTask) : null;
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error updating task {id}: {ex.Message}");
                return null;
            }
        }

        public async System.Threading.Tasks.Task<bool> DeleteTaskAsync(int id, int userId)
        {
            try
            {
                var task = await _context.Tasks.FindAsync(id);
                if (task == null)
                    return false;

                // Only creator or admin can delete
                var user = await _context.Users.FindAsync(userId);
                if (task.CreatedById != userId && user?.Role != AppConstants.Roles.Admin)
                    return false;

                _context.Tasks.Remove(task);
                await _context.SaveChangesAsync();

                var activityLog = new ActivityLog
                {
                    UserId = userId,
                    TaskId = id,
                    Action = "Deleted",
                    Description = $"Task '{task.Title}' deleted",
                    EntityType = "Task",
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(activityLog);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Task {id} deleted by user {userId}.");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error deleting task {id}: {ex.Message}");
                return false;
            }
        }

        public async System.Threading.Tasks.Task<TaskResponse?> UpdateTaskStatusAsync(int id, string status, int userId)
        {
            try
            {
                var task = await _context.Tasks.FindAsync(id);
                if (task == null)
                    return null;

                task.Status = status;
                task.IsCompleted = status == AppConstants.TaskStatus.Completed;
                task.UpdatedAt = DateTime.UtcNow;

                _context.Tasks.Update(task);
                await _context.SaveChangesAsync();

                var activityLog = new ActivityLog
                {
                    UserId = userId,
                    TaskId = task.Id,
                    Action = "Status Changed",
                    Description = $"Task '{task.Title}' status changed to {status}",
                    EntityType = "Task",
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(activityLog);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Task {id} status updated to {status} by user {userId}.");

                var updatedTask = await _context.Tasks
                    .Include(t => t.AssignedToUser)
                    .Include(t => t.CreatedByUser)
                    .FirstOrDefaultAsync(t => t.Id == id);

                return updatedTask != null ? MapToTaskResponse(updatedTask) : null;
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error updating task status {id}: {ex.Message}");
                return null;
            }
        }

        public async System.Threading.Tasks.Task<TaskResponse?> AssignTaskAsync(int taskId, int assignedToId, int userId)
        {
            try
            {
                var task = await _context.Tasks.FindAsync(taskId);
                if (task == null)
                    return null;

                // Only creator or admin can assign
                var user = await _context.Users.FindAsync(userId);
                if (task.CreatedById != userId && user?.Role != AppConstants.Roles.Admin)
                    return null;

                var assignedToUser = await _context.Users.FindAsync(assignedToId);
                if (assignedToUser == null)
                    return null;

                task.AssignedToId = assignedToId;
                task.UpdatedAt = DateTime.UtcNow;

                _context.Tasks.Update(task);
                await _context.SaveChangesAsync();

                var activityLog = new ActivityLog
                {
                    UserId = userId,
                    TaskId = task.Id,
                    Action = "Assigned",
                    Description = $"Task '{task.Title}' assigned to {assignedToUser.Username}",
                    EntityType = "Task",
                    CreatedAt = DateTime.UtcNow
                };
                _context.ActivityLogs.Add(activityLog);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Task {taskId} assigned to user {assignedToId} by user {userId}.");

                var updatedTask = await _context.Tasks
                    .Include(t => t.AssignedToUser)
                    .Include(t => t.CreatedByUser)
                    .FirstOrDefaultAsync(t => t.Id == taskId);

                return updatedTask != null ? MapToTaskResponse(updatedTask) : null;
            }
            catch (Exception ex)
            {
                _logger.LogError($"Error assigning task {taskId}: {ex.Message}");
                return null;
            }
        }

        private TaskResponse MapToTaskResponse(Task task)
        {
            return new TaskResponse
            {
                Id = task.Id,
                Title = task.Title,
                Description = task.Description,
                Status = task.Status,
                Priority = task.Priority,
                AssignedToId = task.AssignedToId,
                AssignedToUsername = task.AssignedToUser?.Username,
                CreatedById = task.CreatedById,
                CreatedByUsername = task.CreatedByUser?.Username,
                CreatedAt = task.CreatedAt,
                UpdatedAt = task.UpdatedAt,
                DueDate = task.DueDate,
                IsCompleted = task.IsCompleted
            };
        }
    }
}
