namespace Talabat.API.Common;

// Throw these from any service. AppExceptionHandler turns them into a clean JSON
// error with the right status code, so controllers don't need try/catch.
//
//   throw new NotFoundException("Restaurant not found");
//   throw new ForbiddenException("You do not own this restaurant");
public class AppException : Exception
{
    public int StatusCode { get; }

    public AppException(int statusCode, string message) : base(message)
    {
        StatusCode = statusCode;
    }
}

public class BadRequestException(string message) : AppException(StatusCodes.Status400BadRequest, message);
public class UnauthorizedException(string message) : AppException(StatusCodes.Status401Unauthorized, message);
public class ForbiddenException(string message) : AppException(StatusCodes.Status403Forbidden, message);
public class NotFoundException(string message) : AppException(StatusCodes.Status404NotFound, message);
public class ConflictException(string message) : AppException(StatusCodes.Status409Conflict, message);
