namespace POCBackendAPI.Constants
{
    public static class AppConstants
    {
        public const string JwtSecret = "your-super-secret-key-change-this-in-production-with-minimum-32-characters";
        public const string JwtIssuer = "TaskTrackingApp";
        public const string JwtAudience = "TaskTrackingAppUsers";
        public const int JwtExpirationMinutes = 60;

        public static class Roles
        {
            public const string Admin = "Admin";
            public const string User = "User";
        }

        public static class TaskStatus
        {
            public const string Pending = "Pending";
            public const string InProgress = "In Progress";
            public const string Completed = "Completed";
        }

        public static class TaskPriority
        {
            public const string Low = "Low";
            public const string Normal = "Normal";
            public const string High = "High";
        }
    }
}
