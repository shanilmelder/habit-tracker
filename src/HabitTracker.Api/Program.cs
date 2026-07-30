using HabitTracker.Api.Features.Entries;
using HabitTracker.Api.Features.Statistics;
using HabitTracker.Api.Infrastructure.Auth;
using HabitTracker.Api.Infrastructure.Database;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddAuthentication().AddJwtBearer();
builder.Services.AddAuthorization();
builder.Services.AddHealthChecks();

var app = builder.Build();

// In development, inject a fixed user ID so endpoints can be tested without JWT.
// UseAuthentication is still called after so that JWT works when a token is present.
if (app.Environment.IsDevelopment())
    app.UseMiddleware<DevAuthMiddleware>();

app.UseAuthentication();
app.UseAuthorization();

app.MapHealthChecks("/health");
app.MapStatisticsEndpoints();
app.MapEntriesEndpoints();

app.Run();
