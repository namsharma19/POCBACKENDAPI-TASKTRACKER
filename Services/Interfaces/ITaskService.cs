using POCBackendAPI.Models;
using POCBackendAPI.Models.DTOs;

namespace POCBackendAPI.Services.Interfaces
{
    public interface ITaskService
    {
        System.Threading.Tasks.Task<IEnumerable<TaskResponse>> GetAllTasksAsync();
        System.Threading.Tasks.Task<IEnumerable<TaskResponse>> GetTasksByUserAsync(int userId);
        System.Threading.Tasks.Task<IEnumerable<TaskResponse>> GetAssignedTasksAsync(int userId);
        System.Threading.Tasks.Task<TaskResponse?> GetTaskByIdAsync(int id);
        System.Threading.Tasks.Task<TaskResponse> CreateTaskAsync(TaskDto taskDto, int createdById);
        System.Threading.Tasks.Task<TaskResponse?> UpdateTaskAsync(int id, TaskDto taskDto, int userId);
        System.Threading.Tasks.Task<bool> DeleteTaskAsync(int id, int userId);
        System.Threading.Tasks.Task<TaskResponse?> UpdateTaskStatusAsync(int id, string status, int userId);
        System.Threading.Tasks.Task<TaskResponse?> AssignTaskAsync(int taskId, int assignedToId, int userId);
    }
}
