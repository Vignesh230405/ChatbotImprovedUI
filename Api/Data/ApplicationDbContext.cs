using Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<Production> Productions { get; set; }
    public DbSet<Machine> Machines { get; set; }
    public DbSet<WorkStatus> WorkStatuses { get; set; }
    public DbSet<Shift> Shifts { get; set; }
    public DbSet<Line> Lines { get; set; }
    public DbSet<ProductionData> ProductionData { get; set; }
    public DbSet<ProductionLog> ProductionLogs { get; set; }
    public DbSet<Reminder> Reminders { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Production>(e =>
        {
            e.HasNoKey();
            e.ToTable("production");
        });
    }
}
