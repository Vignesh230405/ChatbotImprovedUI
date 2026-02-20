using Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("shift")]
public class ShiftController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ShiftController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> Get()
    {
        var data = await _db.Shifts.ToListAsync();
        return Ok(data);
    }
}
