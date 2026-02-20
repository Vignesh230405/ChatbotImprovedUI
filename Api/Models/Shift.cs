using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models;

[Table("shift")]
public class Shift
{
    [Key]
    [Column("id")]
    public int Id { get; set; }

    [Column("name")]
    public string? Name { get; set; }

    [Column("groupnm")]
    public string? GroupName { get; set; }

    [Column("startTime")]
    public string? StartTime { get; set; }

    [Column("endTime")]
    public string? EndTime { get; set; }

    [Column("remarks")]
    public string? Remarks { get; set; }

    [Column("enable")]
    public bool? Enable { get; set; }

    [Column("active")]
    public bool? Active { get; set; }

    [Column("createdby")]
    public string? CreatedBy { get; set; }

    [Column("createdatetime")]
    public DateTime? CreatedDateTime { get; set; }

    [Column("modifiedby")]
    public string? ModifiedBy { get; set; }

    [Column("deletedby")]
    public string? DeletedBy { get; set; }

    [Column("deleteddatetime")]
    public DateTime? DeletedDateTime { get; set; }
}