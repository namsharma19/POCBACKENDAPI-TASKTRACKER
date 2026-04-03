using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using POCBackendAPI.Constants;
using POCBackendAPI.Models.DTOs;
using POCBackendAPI.Services.Interfaces;
using System.Security.Claims;

namespace POCBackendAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TasksController : ControllerBase
    {
        private readonly ITaskService _taskService;
        private readonly ILogger<TasksController> _logger;

        public TasksController(ITaskService taskService, ILogger<TasksController> logger)
        {
            _taskService = taskService;
            _logger = logger;
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            return int.TryParse(userIdClaim?.Value, out var userId) ? userId : 0;
        }

        private string? GetUserRole()
        {
            return User.FindFirst(ClaimTypes.Role)?.Value;
        }

        /// <summary>
        /// Get all tasks (Admin only)
        /// </summary>
        [HttpGet("all")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllTasks()
        {
            var tasks = await _taskService.GetAllTasksAsync();
            return Ok(new { success = true, data = tasks });
        }

        /// <summary>
        /// Get tasks created by current user
        /// </summary>
        [HttpGet("created")]
        public async Task<IActionResult> GetMyCreatedTasks()
        {
            var userId = GetUserId();
            var tasks = await _taskService.GetTasksByUserAsync(userId);
            return Ok(new { success = true, data = tasks });
        }

        /// <summary>
        /// Get tasks assigned to current user
        /// </summary>
        [HttpGet("assigned")]
        public async Task<IActionResult> GetMyAssignedTasks()
        {
            var userId = GetUserId();
            var tasks = await _taskService.GetAssignedTasksAsync(userId);
            return Ok(new { success = true, data = tasks });
        }

        /// <summary>
        /// Get a specific task by ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetTaskById(int id)
        {
            var task = await _taskService.GetTaskByIdAsync(id);
            if (task == null)
                return NotFound(new { success = false, message = "Task not found." });

            return Ok(new { success = true, data = task });
        }

        /// <summary>
        /// Create a new task
        /// </summary>
        [HttpPost]
        public async Task<IActionResult> CreateTask([FromBody] TaskDto taskDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetUserId();
            var task = await _taskService.CreateTaskAsync(taskDto, userId);
            return CreatedAtAction(nameof(GetTaskById), new { id = task.Id }, new { success = true, data = task });
        }

        /// <summary>
        /// Update an existing task
        /// </summary>
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTask(int id, [FromBody] TaskDto taskDto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var userId = GetUserId();
            var updatedTask = await _taskService.UpdateTaskAsync(id, taskDto, userId);

            if (updatedTask == null)
                return Forbid();

            return Ok(new { success = true, data = updatedTask });
        }

        /// <summary>
        /// Delete a task
        /// </summary>
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTask(int id)
        {
            var userId = GetUserId();
            var result = await _taskService.DeleteTaskAsync(id, userId);

            if (!result)
                return Forbid();

            return Ok(new { success = true, message = "Task deleted successfully." });
        }

        /// <summary>
        /// Update task status
        /// </summary>
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateTaskStatus(int id, [FromBody] StatusUpdateRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Status))
                return BadRequest(new { success = false, message = "Status is required." });

            var userId = GetUserId();
            var updatedTask = await _taskService.UpdateTaskStatusAsync(id, request.Status, userId);

            if (updatedTask == null)
                return NotFound(new { success = false, message = "Task not found." });

            return Ok(new { success = true, data = updatedTask });
        }

        /// <summary>
        /// Assign task to a user
        /// </summary>
        [HttpPatch("{id}/assign")]
        public async Task<IActionResult> AssignTask(int id, [FromBody] AssignTaskRequest request)
        {
            if (request.AssignedToId <= 0)
                return BadRequest(new { success = false, message = "Valid user ID is required." });

            var userId = GetUserId();
            var updatedTask = await _taskService.AssignTaskAsync(id, request.AssignedToId, userId);

            if (updatedTask == null)
                return Forbid();

            return Ok(new { success = true, data = updatedTask });
        }
    }

    public class StatusUpdateRequest
    {
        public string? Status { get; set; }
    }

    public class AssignTaskRequest
    {
        public int AssignedToId { get; set; }
    }
}
