using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models;

[Table("production")]
public class Production
{
    [Column("day")]
    public string Day { get; set; } = string.Empty;

    [Column("production_count")]
    public int ProductionCount { get; set; }
}
