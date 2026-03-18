using Api.Data;
using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json.Serialization;
using Api.Services;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<MongoMachineService>();

// 1. Add Controllers with CamelCase JSON formatting
builder.Services.AddControllers()
    .AddNewtonsoftJson(options =>
    {
        // This ensures C# 'CreatedDate' becomes JSON 'createdDate'
        options.SerializerSettings.ContractResolver = new CamelCasePropertyNamesContractResolver();
        options.SerializerSettings.ReferenceLoopHandling = Newtonsoft.Json.ReferenceLoopHandling.Ignore;
    });

// 2. Swagger/OpenAPI setup
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// 3. Configure CORS
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// 4. Database Connection (PostgreSQL)
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? "Host=localhost;Port=5432;Database=mech_engine_db;Username=postgres;Password=postgres";

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseNpgsql(connectionString));

var app = builder.Build();

// 5. Configure the HTTP request pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Ensure CORS is applied before MapControllers
app.UseCors();

app.UseAuthorization();

app.MapControllers();

app.Run();