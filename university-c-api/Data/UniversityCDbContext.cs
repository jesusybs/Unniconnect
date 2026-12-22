using Microsoft.EntityFrameworkCore;
using university_c_api.Models;

namespace university_c_api.Data;

public class UniversityCDbContext : DbContext
{
    public UniversityCDbContext(DbContextOptions<UniversityCDbContext> options)
        : base(options)
    {
    }

    public DbSet<StudentRecord> Students => Set<StudentRecord>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<StudentRecord>(entity =>
        {
            entity.ToTable("students_upds");
            entity.HasIndex(e => e.EstCode).IsUnique();
            entity.HasIndex(e => e.NumberIdentify);
        });
    }
}
