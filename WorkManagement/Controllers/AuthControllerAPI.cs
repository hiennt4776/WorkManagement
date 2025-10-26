using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using WorkManagement.Attributes;
using WorkManagement.Constants;
using WorkManagement.DTOs;
using WorkManagement.Mappers;
using WorkManagement.Models;
using WorkManagement.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace WorkManagement.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthControllerAPI : ControllerBase
    {
        private readonly IConfiguration _config;
        private readonly IUserService _userService;
        private readonly IUserMapper _userMapper;
        private readonly string _secretKey;
        private readonly string _issuer;

        public AuthControllerAPI(IConfiguration config,
            IUserService userService,
            IUserMapper userMapper)
        {
            _config = config;
            _userService = userService;
            _userMapper = userMapper;
            _secretKey = _config["Application:Auth:SecretKey"];
            _issuer = _config["Application:Auth:Issuer"];
        }

        [HttpPost]
        [AllowAnonymous]
        [Route("login")]
        public async Task<IActionResult> Login([FromBody] UserDTO model)
        {
            var user = await AuthenticateUserAsync(model);
            if (user == null)
            {
                return Unauthorized();
            }

            if (user.IsLocked == true)
            {
                if (string.IsNullOrWhiteSpace(user.ReasonLock))
                {
                    return Ok(new { message = "Account has been locked by administrator" });
                }
                else
                {
                    return Ok(new { message = "Account has been locked by administrator, lock reason: " + user.ReasonLock });
                }
            }

            return Ok(new { token = GenerateJSONWebToken(user) });
        }

        [HttpGet]
        [Authorization("RoleBasedPolicy")]
        [Route("current-user")]
        public async Task<IActionResult> CurrentUser()
        {
            var username = HttpContext.User.Claims
                .Where(c => c.Type == JWTClaims.USERNAME)
                .Select(c => c.Value)
                .SingleOrDefault();

            if (username == null)
            {
                return BadRequest(new { Message = "Không tìm thấy người dùng trong hệ thống" });
            }

            var user = await _userService.FindUserByUsernameAsync(username);
            if (user == null)
            {
                return NotFound();
            }

            return Ok(_userMapper.From(user));
        }

        private string GenerateJSONWebToken(User user)
        {
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_secretKey));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var roles = $"[{string.Join(",", user.UserRoles.Select(ur => $"\"{ur.Role.RoleName}\""))}]";

            var claims = new[] {
                new Claim(JWTClaims.USERNAME, user.Username),
                new Claim(JWTClaims.ROLES, roles, JsonClaimValueTypes.JsonArray)
            };

            var token = new JwtSecurityToken(
                _issuer,
                _issuer,
                claims,
                expires: DateTime.Now.AddDays(1),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private async Task<User?> AuthenticateUserAsync(UserDTO login)
        {
            var isValidUser = await _userService.CheckValidUserAsync(login);
            if (isValidUser)
            {
                return await _userService.FindUserByUsernameAsync(login.Username);
            }
            return null;
        }
    }
}
