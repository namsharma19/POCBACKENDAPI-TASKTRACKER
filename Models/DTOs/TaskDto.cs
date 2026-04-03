namespace POCBackendAPI.Models.DTOs
{
    public class TaskDto
    {
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Status { get; set; } = "Pending";
        public string Priority { get; set; } = "Normal";
        public int? AssignedToId { get; set; }
        public DateTime? DueDate { get; set; }
    }
}
