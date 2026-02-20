using Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Route("work_status")]
public class WorkStatusController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    public WorkStatusController(ApplicationDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult> Get([FromQuery] string? worker, [FromQuery] string? shift, [FromQuery] string? shift_time)
    {
        var query = _db.WorkStatuses.AsQueryable();
        if (!string.IsNullOrEmpty(worker))
            query = query.Where(x => EF.Functions.ILike(x.Worker!, worker));
        if (!string.IsNullOrEmpty(shift))
            query = query.Where(x => EF.Functions.ILike(x.Shift!, shift));
        if (!string.IsNullOrEmpty(shift_time))
            query = query.Where(x => EF.Functions.ILike(x.ShiftTime!, shift_time));
        var data = await query.ToListAsync();
        return Ok(data);
    }
}
