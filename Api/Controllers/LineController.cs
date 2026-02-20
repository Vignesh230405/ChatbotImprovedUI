using Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("line")]
public class LineController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public LineController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> Get()
    {
        var data = await _db.Lines.ToListAsync();
        return Ok(data);
    }
}
