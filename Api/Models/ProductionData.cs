using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models;

[Table("production_data")]
public class ProductionData
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("createdDate")] public string? CreatedDate { get; set; }
    [Column("L1Name")] public string? L1Name { get; set; }
    [Column("plant")] public string? Plant { get; set; }
    [Column("line")] public string? Line { get; set; }
    [Column("partNumber")] public string? PartNumber { get; set; }
    [Column("machineName")] public string? MachineName { get; set; }
    [Column("startTime")] public string? StartTime { get; set; }
    [Column("EndTime")] public string? EndTime { get; set; }
    [Column("hour")] public string? Hour { get; set; }
    [Column("shift")] public string? Shift { get; set; }

    [Column("actual")] public double? Actual { get; set; }
    [Column("target")] public double? Target { get; set; }

    [Column("totalTime")] public double? TotalTime { get; set; }
    [Column("availableTime")] public double? AvailableTime { get; set; }
    [Column("scheduledDowntime")] public double? ScheduledDowntime { get; set; }

    [Column("updateDate")] public string? UpdateDate { get; set; }

    [Column("availability")] public double? Availability { get; set; }
    [Column("productionTime")] public double? ProductionTime { get; set; }
    [Column("cycleTime")] public double? CycleTime { get; set; }
    [Column("fttLoss")] public double? FttLoss { get; set; }
    [Column("oee")] public double? Oee { get; set; }
    [Column("quality")] public double? Quality { get; set; }
    [Column("downTime")] public double? DownTime { get; set; }
    [Column("totalSlowRunning")] public double? TotalSlowRunning { get; set; }
    [Column("totalMicroStoppage")] public double? TotalMicroStoppage { get; set; }
    [Column("totalIdleTime")] public double? TotalIdleTime { get; set; }
    [Column("totalCycleTime")] public double? TotalCycleTime { get; set; }

    [Column("parts_percycle")] public int? PartsPercycle { get; set; }
}