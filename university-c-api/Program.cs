using Microsoft.EntityFrameworkCore;
using university_c_api.Data;
using university_c_api.Repositories;
using university_c_api.Services;

var builder = WebApplication.CreateBuilder(args);

var port = Environment.GetEnvironmentVariable("PORT") ?? "3003";
builder.WebHost.UseUrls($"http://127.0.0.1:{port}");

builder.Services.AddControllers();
builder.Services.AddDbContext<UniversityCDbContext>(options =>
    options.UseSqlite("Data Source=university_c.db"));

// Inyección de Dependencias + Patrón Repository (DIP)
builder.Services.AddScoped<IStudentRepository, EfStudentRepository>();
builder.Services.AddScoped<StudentService>();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<UniversityCDbContext>();
    DbInitializer.Seed(db);
}

app.MapControllers();

Console.WriteLine($"Universidad C API (ASP.NET Core 8 + EF Core) iniciada en http://127.0.0.1:{port}/api/upds/students");
app.Run();
