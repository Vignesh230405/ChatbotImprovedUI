using Api.Data;
using Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("[controller]")]
public class ProductionController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ProductionController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Production>>> Get()
    {
        var data = await _db.Productions.FromSqlRaw("SELECT day, production_count FROM production").ToListAsync();
        return Ok(data);
    }
}
