using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using POCBackendAPI.Data;
using POCBackendAPI.Models.DTOs;

namespace POCBackendAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<UsersController> _logger;

        public UsersController(ApplicationDbContext context, ILogger<UsersController> logger)
        {
            _context = context;
            _logger = logger;
        }

        /// <summary>
        /// Get all users (Admin only)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _context.Users
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Email = u.Email,
                    Role = u.Role
                })
                .ToListAsync();

            return Ok(new { success = true, data = users });
        }

        /// <summary>
        /// Get users available for task assignment based on current user's role
        /// </summary>
        [HttpGet("assignable")]
        public async Task<IActionResult> GetAssignableUsers()
        {
            var role = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
            
            var query = _context.Users.AsQueryable();

            if (role != POCBackendAPI.Constants.AppConstants.Roles.Admin)
            {
                // Non-admins can only assign to users with the 'User' role
                query = query.Where(u => u.Role == POCBackendAPI.Constants.AppConstants.Roles.User);
            }

            var users = await query
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Email = u.Email,
                    Role = u.Role
                })
                .ToListAsync();

            return Ok(new { success = true, data = users });
        }

        /// <summary>
        /// Get user by ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<IActionResult> GetUserById(int id)
        {
            var user = await _context.Users
                .Where(u => u.Id == id)
                .Select(u => new UserDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Email = u.Email,
                    Role = u.Role
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return NotFound(new { success = false, message = "User not found." });

            return Ok(new { success = true, data = user });
        }

        /// <summary>
        /// Get activity logs for a user (Admin only)
        /// </summary>
        [HttpGet("{id}/activity-logs")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetUserActivityLogs(int id)
        {
            var logs = await _context.ActivityLogs
                .Where(al => al.UserId == id)
                .OrderByDescending(al => al.CreatedAt)
                .Select(al => new
                {
                    al.Id,
                    al.Action,
                    al.Description,
                    al.EntityType,
                    al.CreatedAt
                })
                .ToListAsync();

            return Ok(new { success = true, data = logs });
        }
    }
}
