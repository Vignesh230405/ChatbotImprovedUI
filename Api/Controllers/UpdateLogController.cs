using Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("update_log")]
public class UpdateLogController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public UpdateLogController(ApplicationDbContext db) => _db = db;

    [HttpPut]
    public async Task<ActionResult> Put([FromBody] Dictionary<string, object?> data)
    {
        if (!data.TryGetValue("LogID", out var logIdObj) || logIdObj == null || string.IsNullOrEmpty(logIdObj.ToString()))
            return BadRequest(new { error = "LogID is required" });
        var logId = logIdObj.ToString()!;
        var log = await _db.ProductionLogs.FirstOrDefaultAsync(x => x.LogId == logId);
        if (log == null) return NotFound(new { error = "Log not found" });
        var allowed = new[] { "LogType", "LogCategory", "Priority", "LogDescription", "LogStatus", "RaisedBy", "RaisedOn", "ResolvedBy", "ResolvedOn", "Comments", "IntimatedOn" };
        foreach (var key in allowed)
        {
            if (data.TryGetValue(key, out var val) && val != null)
            {
                var strVal = val.ToString();
                _ = key switch
                {
                    "LogType" => log.LogType = strVal!,
                    "LogCategory" => log.LogCategory = strVal!,
                    "Priority" => log.Priority = strVal!,
                    "LogDescription" => log.LogDescription = strVal!,
                    "LogStatus" => log.LogStatus = strVal!,
                    "RaisedBy" => log.RaisedBy = strVal!,
                    "RaisedOn" => log.RaisedOn = strVal!,
                    "ResolvedBy" => log.ResolvedBy = strVal,
                    "ResolvedOn" => log.ResolvedOn = strVal,
                    "Comments" => log.Comments = strVal!,
                    "IntimatedOn" => log.IntimatedOn = strVal,
                    _ => ""
                };
            }
        }
        await _db.SaveChangesAsync();
        return Ok(new { message = "Log updated successfully" });
    }
}
