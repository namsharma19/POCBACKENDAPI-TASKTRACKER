using Microsoft.EntityFrameworkCore;
using POCBackendAPI.Models;
using Task = POCBackendAPI.Models.Task;

namespace POCBackendAPI.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Task> Tasks { get; set; }
        public DbSet<ActivityLog> ActivityLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // ── User ──────────────────────────────────────────────────────────
            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.Id);
                entity.Property(u => u.Id).HasColumnName("Id");
                entity.Property(u => u.Username).IsRequired().HasMaxLength(100);
                entity.Property(u => u.Email).IsRequired().HasMaxLength(200);
                entity.Property(u => u.PasswordHash).IsRequired();
                entity.Property(u => u.Role).IsRequired().HasMaxLength(50);
                entity.HasIndex(u => u.Username).IsUnique();
                entity.HasIndex(u => u.Email).IsUnique();
            });

            // ── Task ──────────────────────────────────────────────────────────
            modelBuilder.Entity<Task>(entity =>
            {
                entity.HasKey(t => t.Id);
                entity.Property(t => t.Id).HasColumnName("Id");
                entity.Property(t => t.Title).IsRequired().HasMaxLength(200);
                entity.Property(t => t.Description).IsRequired().HasMaxLength(2000);
                entity.Property(t => t.Status).IsRequired().HasMaxLength(50);
                entity.Property(t => t.Priority).IsRequired().HasMaxLength(50);

                entity.HasOne(t => t.AssignedToUser)
                      .WithMany(u => u.AssignedTasks)
                      .HasForeignKey(t => t.AssignedToId)
                      .OnDelete(DeleteBehavior.SetNull);

                entity.HasOne(t => t.CreatedByUser)
                      .WithMany(u => u.CreatedTasks)
                      .HasForeignKey(t => t.CreatedById)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            // ── ActivityLog ───────────────────────────────────────────────────
            modelBuilder.Entity<ActivityLog>(entity =>
            {
                entity.HasKey(a => a.Id);
                entity.Property(a => a.Id).HasColumnName("Id");
                entity.Property(a => a.Action).IsRequired().HasMaxLength(100);
                entity.Property(a => a.Description).IsRequired().HasMaxLength(500);
                entity.Property(a => a.EntityType).IsRequired().HasMaxLength(50);

                entity.HasOne(a => a.User)
                      .WithMany(u => u.ActivityLogs)
                      .HasForeignKey(a => a.UserId)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(a => a.Task)
                      .WithMany(t => t.ActivityLogs)
                      .HasForeignKey(a => a.TaskId)
                      .OnDelete(DeleteBehavior.SetNull);
            });
        }
    }
}
