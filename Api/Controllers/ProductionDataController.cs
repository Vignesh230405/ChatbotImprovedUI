using Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("production_data")]
public class ProductionDataController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public ProductionDataController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> Get()
    {
        var data = await _db.ProductionData.ToListAsync();
        return Ok(data);
    }
}
