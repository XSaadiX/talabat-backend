namespace Talabat.API.Common;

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
