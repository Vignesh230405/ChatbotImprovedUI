using MongoDB.Driver;
using Api.Models;

namespace Api.Services
{
    public class MongoMachineService
    {
        private readonly IMongoCollection<MachineMongoModel> _machines;

        public MongoMachineService(IConfiguration config)
        {
            var client = new MongoClient(config["MongoDB:ConnectionString"]);

            var database = client.GetDatabase(config["MongoDB:DatabaseName"]);

            _machines = database.GetCollection<MachineMongoModel>(
                config["MongoDB:MachineCollection"]
            );
        }

        public async Task<List<MachineMongoModel>> QueryMachines(
    string startDate,
    string endDate,
    string line,
    string machine,
    string shift)
{
    var builder = Builders<MachineMongoModel>.Filter;

    // ✅ BASE FILTER (empty)
    var filter = builder.Empty;

    // ✅ HANDLE START DATE
    if (!string.IsNullOrEmpty(startDate))
    {
        filter &= builder.Gte(x => x.createdDate, startDate);
    }

    // ✅ HANDLE END DATE
    if (!string.IsNullOrEmpty(endDate))
    {
        filter &= builder.Lte(x => x.createdDate, endDate);
    }

    // ✅ LINE
    if (!string.IsNullOrEmpty(line) && line != "All Lines")
        filter &= builder.Eq(x => x.line, line);

    // ✅ MACHINE
    if (!string.IsNullOrEmpty(machine) && machine != "All Machines")
        filter &= builder.Eq(x => x.machineName, machine);

    // ✅ SHIFT
    if (!string.IsNullOrEmpty(shift) && shift != "All Shifts")
        filter &= builder.Eq(x => x.shift, shift);

    var result = await _machines.Find(filter).ToListAsync();

    return result;
}
    }
}