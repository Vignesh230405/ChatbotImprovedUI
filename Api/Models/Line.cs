using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models;

[Table("line")]
public class Line
{
    [Key]
    [Column("line_id")]
    public string LineId { get; set; } = null!;

    [Column("name")]
    public string? Name { get; set; }

    [Column("remarks")]
    public string? Remarks { get; set; }

    [Column("code")]
    public string? Code { get; set; }

    [Column("costCentre")]
    public string? CostCentre { get; set; }

    [Column("costCentreName")]
    public string? CostCentreName { get; set; }

    [Column("plant")]
    public string? Plant { get; set; }

    [Column("active")]
    public bool? Active { get; set; }

    [Column("createdby")]
    public string? CreatedBy { get; set; }

    [Column("createdatetime")]
    public DateTime? CreatedDateTime { get; set; }

    [Column("modifiedby")]
    public string? ModifiedBy { get; set; }

    [Column("modifeddatetime")]
    public DateTime? ModifiedDateTime { get; set; }

    [Column("deletedby")]
    public string? DeletedBy { get; set; }

    [Column("deleteddatetime")]
    public DateTime? DeletedDateTime { get; set; }
}