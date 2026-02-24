using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models;

[Table("machine")]
public class Machine
{
    [Key]
    [Column("machine_id")]
    public string MachineId { get; set; }=null!;

    [Column("name")]
    public string? Name { get; set; }

    [Column("line_id")]
    public string? LineId { get; set; }

    [Column("plant")]
    public string? Plant { get; set; }

    [Column("active")]
    public bool? Active { get; set; }
}