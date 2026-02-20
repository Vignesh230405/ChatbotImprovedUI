using Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("machine")]
public class MachineController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public MachineController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> Get()
    {
        var data = await _db.Machines.ToListAsync();
        return Ok(data);
    }
}
