using Api.Data;
using Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("[controller]")]
public class LogController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public LogController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> Get()
    {
        var data = await _db.ProductionLogs.ToListAsync();
        return Ok(data);
    }

    [HttpPut]
    [HttpPost]
    public async Task<ActionResult> PutOrPost([FromBody] ProductionLogDto dto)
    {
        if (string.IsNullOrEmpty(dto.LogID) || string.IsNullOrEmpty(dto.LogType) || string.IsNullOrEmpty(dto.LogDescription))
            return BadRequest(new { error = "Missing required fields" });

        var log = new ProductionLog
        {
            LogId = dto.LogID,
            LogType = dto.LogType,
            LogCategory = dto.LogCategory ?? "General",
            Priority = dto.Priority ?? "Medium",
            LogDescription = dto.LogDescription,
            LogStatus = dto.LogStatus ?? "Open",
            RaisedBy = dto.RaisedBy ?? "System",
            RaisedOn = dto.RaisedOn ?? "NoDate",
            ResolvedBy = dto.ResolvedBy ?? "Not Assigned",
            ResolvedOn = dto.ResolvedOn,
            Comments = dto.Comments ?? "No comments",
            IntimatedOn = dto.IntimatedOn ?? dto.RaisedOn ?? "NoDate"
        };
        _db.ProductionLogs.Add(log);
        await _db.SaveChangesAsync();
        return StatusCode(201, new { message = "Production log inserted successfully", LogID = dto.LogID });
    }
}

public class ProductionLogDto
{
    public string? LogID { get; set; }
    public string? LogType { get; set; }
    public string? LogCategory { get; set; }
    public string? Priority { get; set; }
    public string? LogDescription { get; set; }
    public string? LogStatus { get; set; }
    public string? RaisedBy { get; set; }
    public string? RaisedOn { get; set; }
    public string? ResolvedBy { get; set; }
    public string? ResolvedOn { get; set; }
    public string? Comments { get; set; }
    public string? IntimatedOn { get; set; }
}
