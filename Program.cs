using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using POCBackendAPI.Constants;
using POCBackendAPI.Data;
using POCBackendAPI.Middleware;
using POCBackendAPI.Models;
using POCBackendAPI.Services;
using POCBackendAPI.Services.Interfaces;

var builder = WebApplication.CreateBuilder(args);

// ── Controllers ─────────────────────────────────────────────────────────────
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();

// ── Swagger ──────────────────────────────────────────────────────────────────
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title       = "Task Tracking API",
        Version     = "v1",
        Description = "REST API for Task Management with JWT Authentication & Role-Based Authorization."
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name         = "Authorization",
        Type         = SecuritySchemeType.Http,
        Scheme       = "bearer",
        BearerFormat = "JWT",
        In           = ParameterLocation.Header,
        Description  = "Paste ONLY the token (no 'Bearer' prefix needed)."
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
            },
            Array.Empty<string>()
        }
    });
});

// ── Database ─────────────────────────────────────────────────────────────────
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// ── JWT Authentication ────────────────────────────────────────────────────────
var key = Encoding.ASCII.GetBytes(AppConstants.JwtSecret);

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme    = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey         = new SymmetricSecurityKey(key),
        ValidateIssuer           = true,
        ValidIssuer              = AppConstants.JwtIssuer,
        ValidateAudience         = true,
        ValidAudience            = AppConstants.JwtAudience,
        ValidateLifetime         = true,
        ClockSkew                = TimeSpan.Zero
    };
});

// ── Authorization Policies ───────────────────────────────────────────────────
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("Admin", policy => policy.RequireRole(AppConstants.Roles.Admin));
    options.AddPolicy("User",  policy => policy.RequireRole(AppConstants.Roles.User, AppConstants.Roles.Admin));
});

// ── CORS ─────────────────────────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

// ── Application Services ─────────────────────────────────────────────────────
builder.Services.AddScoped<IAuthenticationService, AuthenticationService>();
builder.Services.AddScoped<ITaskService, TaskService>();

// ── Build App ────────────────────────────────────────────────────────────────
var app = builder.Build();

// ── DB: Migrate + Seed default users ─────────────────────────────────────────
try
{
    using var scope  = app.Services.CreateScope();
    var dbContext    = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    Console.WriteLine("Checking database...");
    
    // Auto-migrate on startup
    await dbContext.Database.MigrateAsync();
    Console.WriteLine("✅ Database and tables are ready.");

    // Seed Admin
    if (!dbContext.Users.Any(u => u.Username == "admin"))
    {
        dbContext.Users.Add(new User
        {
            Username     = "admin",
            Email        = "admin@tasktracker.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
            Role         = AppConstants.Roles.Admin,
            IsActive     = true,
            CreatedAt    = DateTime.UtcNow
        });
        Console.WriteLine("🌱 Seeded → username: admin  | password: Admin@123  | role: Admin");
    }

    // Seed regular User
    if (!dbContext.Users.Any(u => u.Username == "user1"))
    {
        dbContext.Users.Add(new User
        {
            Username     = "user1",
            Email        = "user1@tasktracker.com",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("User@123"),
            Role         = AppConstants.Roles.User,
            IsActive     = true,
            CreatedAt    = DateTime.UtcNow
        });
        Console.WriteLine("🌱 Seeded → username: user1  | password: User@123   | role: User");
    }

    await dbContext.SaveChangesAsync();
}
catch (Exception dbEx)
{
    Console.WriteLine($"❌ DATABASE ERROR: {dbEx.Message}");
    Console.WriteLine($"   Inner: {dbEx.InnerException?.Message}");
}

// ── Middleware Pipeline ───────────────────────────────────────────────────────
//
// Swagger
app.UseSwagger();
app.UseSwaggerUI(c =>
{
    c.SwaggerEndpoint("/swagger/v1/swagger.json", "Task Tracking API v1");
    c.RoutePrefix = "swagger";
    c.DisplayRequestDuration();
    c.EnableDeepLinking();
});

// Root redirect
app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();

// CORS first
app.UseCors("AllowAll");

// HTTPS redirect
app.UseHttpsRedirection();

// Custom middleware
app.UseMiddleware<LoggingMiddleware>();
app.UseMiddleware<ErrorHandlingMiddleware>();

// Auth
app.UseAuthentication();
app.UseAuthorization();

// Controllers
app.MapControllers();

Console.WriteLine("===========================================");
Console.WriteLine("🚀 Task Tracking API is running!");
Console.WriteLine("===========================================");
Console.WriteLine("📚 Swagger : http://localhost:5116/swagger");
Console.WriteLine("📚 Swagger : https://localhost:7207/swagger");
Console.WriteLine("-------------------------------------------");
Console.WriteLine("🔑 Default Credentials:");
Console.WriteLine("   Admin: username=admin  password=Admin@123");
Console.WriteLine("   User:  username=user1  password=User@123");
Console.WriteLine("===========================================");

app.Run();
