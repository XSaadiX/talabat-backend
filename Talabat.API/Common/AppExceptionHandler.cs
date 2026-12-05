using Microsoft.AspNetCore.Diagnostics;

namespace Talabat.API.Common;

// Middleware piece that catches AppException and writes a ProblemDetails response:
// { "status": 404, "title": "Restaurant not found" }
// Any other exception falls through to the default 500 response.
public class AppExceptionHandler : IExceptionHandler
{
    private readonly IProblemDetailsService _problemDetails;

    public AppExceptionHandler(IProblemDetailsService problemDetails)
    {
        _problemDetails = problemDetails;
    }

    public async ValueTask<bool> TryHandleAsync(HttpContext httpContext, Exception exception, CancellationToken cancellationToken)
    {
        if (exception is not AppException appException)
            return false;

        httpContext.Response.StatusCode = appException.StatusCode;

        return await _problemDetails.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            Exception = exception,
            ProblemDetails =
            {
                Status = appException.StatusCode,
                Title = appException.Message
            }
        });
    }
}
