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
        // 1. Tables created without quotes in SQL (Postgres defaults to lowercase)
        modelBuilder.Entity<Production>(e => {
            e.HasNoKey();
            e.ToTable("production");
        });

        modelBuilder.Entity<ProductionData>().ToTable("production_data");
        modelBuilder.Entity<Machine>().ToTable("machine");
        modelBuilder.Entity<Line>().ToTable("line");
        modelBuilder.Entity<Shift>().ToTable("shift");
        modelBuilder.Entity<WorkStatus>().ToTable("work_status");

        // 2. Tables created WITH double quotes in your SQL (Case-Sensitive)
        // Note: Match the exact casing you used in your CREATE TABLE "TableName" script
        modelBuilder.Entity<ProductionLog>().ToTable("ProductionLog");
        modelBuilder.Entity<Reminder>().ToTable("Reminder");
    }
}