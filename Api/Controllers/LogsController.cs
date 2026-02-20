using Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("logs")]
public class LogsController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public LogsController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> Get()
    {
        var data = await _db.ProductionLogs.ToListAsync();
        return Ok(data);
    }
}
