namespace POCBackendAPI.Models
{
    public class Task
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = "Pending"; // "Pending", "In Progress", "Completed"
        public string Priority { get; set; } = "Normal"; // "Low", "Normal", "High"
        public int? AssignedToId { get; set; }
        public int CreatedById { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public DateTime? DueDate { get; set; }
        public bool IsCompleted { get; set; } = false;

        // Navigation properties
        public User? AssignedToUser { get; set; }
        public User? CreatedByUser { get; set; }
        public ICollection<ActivityLog>? ActivityLogs { get; set; }
    }
}
