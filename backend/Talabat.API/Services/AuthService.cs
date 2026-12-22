using Microsoft.EntityFrameworkCore;
using Talabat.API.Common;
using Talabat.API.Data;
using Talabat.API.DTOs.Auth;
using Talabat.API.DTOs.Users;
using Talabat.API.Models.Entities;
using Talabat.API.Models.Enums;
using Talabat.API.Services.Interfaces;

namespace Talabat.API.Services;

public class AuthService : IAuthService
{
    private readonly AppDbContext _db;
    private readonly ITokenService _tokenService;

    public AuthService(AppDbContext db, ITokenService tokenService)
    {
        _db = db;
        _tokenService = tokenService;
    }

    public async Task<AuthResponseDto> RegisterAsync(RegisterDto dto)
    {
        var email = NormalizeEmail(dto.Email);

        if (await _db.Users.AnyAsync(u => u.Email == email))
            throw new ConflictException("This email is already registered.");

        var user = new User
        {
            FullName = dto.FullName.Trim(),
            Email = email,
            PhoneNumber = dto.PhoneNumber?.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = UserRole.Customer // the spec: every new account starts as Customer
        };

        _db.Users.Add(user);
        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException)
        {
            throw new ConflictException("This email is already registered."); // two sign-ups at the same moment
        }

        return BuildAuthResponse(user); // log the user in right after registering
    }

    public async Task<AuthResponseDto> LoginAsync(LoginDto dto)
    {
        var email = NormalizeEmail(dto.Email);
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Email == email);

        // Same message for "no such email" and "wrong password",
        // so an attacker can't find out which emails have accounts.
        if (user is null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            throw new UnauthorizedException("Invalid email or password.");

        return BuildAuthResponse(user);
    }

    public async Task<UserDto> GetProfileAsync(int userId)
    {
        var user = await FindUserAsync(userId);
        return UserDto.FromEntity(user);
    }

    public async Task<UserDto> UpdateProfileAsync(int userId, UpdateProfileDto dto)
    {
        var user = await FindUserAsync(userId);
        user.FullName = dto.FullName.Trim();
        user.PhoneNumber = dto.PhoneNumber?.Trim();
        await _db.SaveChangesAsync();
        return UserDto.FromEntity(user);
    }

    public async Task ChangePasswordAsync(int userId, ChangePasswordDto dto)
    {
        var user = await FindUserAsync(userId);

        if (!BCrypt.Net.BCrypt.Verify(dto.CurrentPassword, user.PasswordHash))
            throw new BadRequestException("Current password is incorrect.");

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.NewPassword);
        await _db.SaveChangesAsync();
    }

    private AuthResponseDto BuildAuthResponse(User user)
    {
        var (token, expiresAt) = _tokenService.GenerateAccessToken(user);
        return new AuthResponseDto
        {
            Token = token,
            ExpiresAt = expiresAt,
            User = UserDto.FromEntity(user)
        };
    }

    private async Task<User> FindUserAsync(int userId) =>
        await _db.Users.FindAsync(userId) ?? throw new NotFoundException("User not found.");

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}
