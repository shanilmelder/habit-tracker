using System.Security.Claims;

namespace HabitTracker.Api.Infrastructure.Auth;

// Injects a fixed user identity in development so endpoints can be exercised without JWT.
// Never registered in production (guarded by IsDevelopment() in Program.cs).
public class DevAuthMiddleware(RequestDelegate next)
{
    public static readonly Guid DevUserId = Guid.Parse("00000000-0000-0000-0000-000000000001");

    public async Task InvokeAsync(HttpContext context)
    {
        var identity = new ClaimsIdentity(
            [new Claim(ClaimTypes.NameIdentifier, DevUserId.ToString())],
            authenticationType: "Dev");
        context.User = new ClaimsPrincipal(identity);
        await next(context);
    }
}
