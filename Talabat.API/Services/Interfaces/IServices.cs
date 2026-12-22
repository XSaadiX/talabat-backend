using Talabat.API.DTOs.Auth;
using Talabat.API.DTOs.Common;
using Talabat.API.DTOs.Users;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;

namespace Talabat.API.Services.Interfaces;

public interface ITokenService
{
    (string Token, DateTime ExpiresAt) GenerateAccessToken(User user);
}

public interface IAuthService
{
    Task<AuthResponseDto> RegisterAsync(RegisterDto dto);
    Task<AuthResponseDto> LoginAsync(LoginDto dto);
    Task<UserDto> GetProfileAsync(int userId);
    Task<UserDto> UpdateProfileAsync(int userId, UpdateProfileDto dto);
    Task ChangePasswordAsync(int userId, ChangePasswordDto dto);
}

public interface IUserService
{
    Task<PagedResult<UserDto>> GetUsersAsync(UserQueryDto query);
    Task<UserDto> GetByIdAsync(int userId);
    Task<UserDto> UpdateRoleAsync(int userId, UserRole newRole, int currentAdminId);
}
