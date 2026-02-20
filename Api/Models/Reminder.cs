using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Api.Models;

[Table("Reminder")]
public class Reminder
{
    [Key]
    [Column("RemID")]
    public string RemId { get; set; } = string.Empty;

    [Column("RemDate")]
    public string RemDate { get; set; } = string.Empty;

    [Column("RemDesc")]
    public string RemDesc { get; set; } = string.Empty;

    [Column("CreatedBy")]
    public string CreatedBy { get; set; } = string.Empty;

    [Column("CreatedOn")]
    public string CreatedOn { get; set; } = string.Empty;

    [Column("status")]
    public string Status { get; set; } = "Pending";
}
