using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models;

[Table("ProductionLog")]
public class ProductionLog
{
    [Key]
    [Column("LogID")]
    public string LogId { get; set; } = string.Empty;

    [Column("LogType")]
    public string LogType { get; set; } = string.Empty;

    [Column("LogCategory")]
    public string LogCategory { get; set; } = "General";

    [Column("Priority")]
    public string Priority { get; set; } = "Medium";

    [Column("LogDescription")]
    public string LogDescription { get; set; } = string.Empty;

    [Column("LogStatus")]
    public string LogStatus { get; set; } = "Open";

    [Column("RaisedBy")]
    public string RaisedBy { get; set; } = "System";

    [Column("RaisedOn")]
    public string RaisedOn { get; set; } = "NoDate";

    [Column("ResolvedBy")]
    public string? ResolvedBy { get; set; }

    [Column("ResolvedOn")]
    public string? ResolvedOn { get; set; }

    [Column("Comments")]
    public string Comments { get; set; } = "No comments";

    [Column("IntimatedOn")]
    public string? IntimatedOn { get; set; }
}
