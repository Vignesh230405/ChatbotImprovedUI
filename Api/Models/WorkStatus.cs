using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models;

[Table("work_status")]
public class WorkStatus
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("worker")]
    public string? Worker { get; set; }

    [Column("shift")]
    public string? Shift { get; set; }

    [Column("shift_time")]
    public string? ShiftTime { get; set; }
}