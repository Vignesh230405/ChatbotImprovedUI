using Microsoft.AspNetCore.Mvc;
using Api.Services;

namespace Api.Controllers
{
    [ApiController]
    [Route("api/machine")]
    public class MongoMachineController : ControllerBase
    {
        private readonly MongoMachineService _service;

        public MongoMachineController(MongoMachineService service)
        {
            _service = service;
        }

       [HttpGet("metric")]
public async Task<IActionResult> GetMetric(
    DateTime? startDate,
    DateTime? endDate,
    string line,
    string machine,
    string shift,
    string metric)
{
    var data = await _service.QueryMachines(
        startDate?.ToString("yyyy-MM-dd"),
        endDate?.ToString("yyyy-MM-dd"),
        line,
        machine,
        shift
    );

    if (!data.Any())
        return NotFound("No data found");

           object result = metric.ToLower() switch
{
    "idletime" => data.Any()
        ? Math.Round(data.Average(x => x.totalIdleTime), 2)
        : 0,

    "cycletime" => data.Any()
        ? Math.Round(data.Average(x => x.cycleTime), 2)
        : 0,

    "actualdowntime" => data.Sum(x => x.downTime),

    "scheduleddowntime" => data.Sum(x => x.scheduledDowntime),

    "partspercycle" => data.Any()
        ? Math.Round(data.Average(x => x.parts_percycle), 2)
        : 0,

    "availabletime" => data.Sum(x => x.availableTime),   // ✅ NEW

    "productiontime" => data.Sum(x => x.productionTime), // ✅ OPTIONAL (recommended)

    "machinestatus" => data.Last().status ? "Running" : "Stopped",

    "systemutilization" => data.Sum(x => x.availableTime) == 0
        ? 0
        : Math.Round(
            data.Sum(x => x.productionTime) /
            (double)data.Sum(x => x.availableTime), 2
          ),

    _ => "Invalid metric"
};
           return Ok(result);
        }
    }
}