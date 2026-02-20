using Api.Data;
using Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("[controller]")]
public class ReminderController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ReminderController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> Get()
    {
        var data = await _db.Reminders.ToListAsync();
        return Ok(data);
    }

    [HttpPost]
    public async Task<ActionResult> Post([FromBody] ReminderDto dto)
    {
        if (string.IsNullOrEmpty(dto.RemID) || string.IsNullOrEmpty(dto.RemDate) || string.IsNullOrEmpty(dto.RemDesc) || string.IsNullOrEmpty(dto.CreatedBy) || string.IsNullOrEmpty(dto.CreatedOn))
            return BadRequest(new { error = "Missing required fields" });
        var rem = new Reminder
        {
            RemId = dto.RemID,
            RemDate = dto.RemDate,
            RemDesc = dto.RemDesc,
            CreatedBy = dto.CreatedBy,
            CreatedOn = dto.CreatedOn,
            Status = dto.status ?? "Pending"
        };
        _db.Reminders.Add(rem);
        await _db.SaveChangesAsync();
        return StatusCode(201, new { message = "Reminder added successfully", RemID = dto.RemID });
    }
}

public class ReminderDto
{
    public string? RemID { get; set; }
    public string? RemDate { get; set; }
    public string? RemDesc { get; set; }
    public string? CreatedBy { get; set; }
    public string? CreatedOn { get; set; }
    public string? status { get; set; }
}
