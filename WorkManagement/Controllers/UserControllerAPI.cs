using log4net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using WorkManagement.Attributes;
using WorkManagement.DTOs;
using WorkManagement.Mappers;
using WorkManagement.Pagination;
using WorkManagement.Services;

namespace WorkManagement.Controllers
{
    [Route("api/user")]
    [ApiController]
    public class UserControllerAPI : ControllerBase
    {
        private IConfiguration _config;
        private readonly IUserService _userService;
        private readonly IUserMapper _userMapper;

        public UserControllerAPI(
            IConfiguration config,
            IUserService userService,
            IUserMapper userMapper)
        {
            _config = config;
            _userService = userService;
            _userMapper = userMapper;
        }

        [HttpPost("search")]
        public async Task<IActionResult> Search([FromBody] SearchParameter searchParameter)
        {
            var userPage = await _userService.SearchAsync(searchParameter);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(userPage.GetPagination()));
            return Ok(userPage);
        }

        [HttpPost("getSearch")]
        public async Task<IActionResult> GetSearch([FromBody] UserSearchParameter userSearchParameter)
        {
            var userPage = await _userService.GetSearchAsync(userSearchParameter);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(userPage.GetPagination()));
            return Ok(userPage);
        }

        [HttpGet("getInfoUserById/{id}")]
        public async Task<IActionResult> GetInfoUserById(int id)
        {
            try
            {
                var userInfo = await _userService.GetInfoUserByIdAsync(id);
                return Ok(userInfo);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }

        [HttpPost]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> CreateUser([FromBody] UserCreateDTO userCreateDTO)
        {
            await _userService.CreateUserAsync(userCreateDTO);
            return Ok();
        }

        [HttpPut("{userId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> UpdateUserById([FromRoute] int userId, [FromBody] UserUpdateDTO userUpdateDTO)
        {
            await _userService.UpdateUserByIdAsync(userId, userUpdateDTO);
            return Ok();
        }

        [HttpPut("resetPassword/{userId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> ResetPassword([FromRoute] int userId, [FromBody] ResetPasswordDTO resetPasswordDTO)
        {
            await _userService.ResetPasswordAsync(userId, resetPasswordDTO);
            return Ok();
        }

        [HttpPut("changePassword")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordDTO passwordDTO)
        {
            await _userService.ChangePasswordAsync(passwordDTO);
            return Ok();
        }

        [HttpDelete("{userId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> Delete([FromRoute] int userId)
        {
            await _userService.DeleteAsync(userId);
            return Ok();
        }

        [HttpPut("lockuser/{userId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> LockUser([FromRoute] int userId, [FromBody] UserLockDTO userLockDTO)
        {
            await _userService.LockUserAsync(userId, userLockDTO);
            return Ok();
        }

        [HttpPut("unlockuser/{userId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> UnLockUser([FromRoute] int userId)
        {
            await _userService.UnLockUserAsync(userId);
            return Ok();
        }
    }
}
