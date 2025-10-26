
using BCrypt.Net;
using log4net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using WorkManagement.Constants;
using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Mapper;
using WorkManagement.Mappers;
using WorkManagement.Models;
using WorkManagement.Pagination;
using Task = System.Threading.Tasks.Task;

namespace WorkManagement.Services
{
    public interface IUserService
    {
        Task<PagedList<UserInfoDTO>> GetSearchAsync(UserSearchParameter userSearchParams);
        Task<PagedList<UserInfoDTO>> SearchAsync(SearchParameter searchParams);

        Task<User?> FindUserByUsernameAsync(string usernameOrEmail);
        Task<bool> CheckValidUserAsync(UserDTO userDTO);
        Task<User> GetCurrentUserAsync();
        Task<Role> GetAvailableRoleAsync(string roleName);

        Task ResetPasswordAsync(int userId, ResetPasswordDTO resetPasswordDTO);
        Task<UserInfoDTO> GetInfoUserByIdAsync(int id);

        Task<int> CreateUserAsync(UserCreateDTO userCreateDTO);
        Task<int> UpdateUserByIdAsync(int userId, UserUpdateDTO userUpdateDTO);

        Task ChangePasswordAsync(ChangePasswordDTO passwordDTO);
        Task LockUserAsync(int userId, UserLockDTO nhanVienDTO);
        Task UnLockUserAsync(int userId);
        Task<int> DeleteAsync(int id);
    }

    public class UserService : IUserService
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(UserService));
        private readonly WorkManagementContext _context;
        private readonly IHttpContextAccessor httpContextAccessor;
        private readonly IRoleMapper _roleMapper;
        private readonly IUserMapper _userMapper;

        public UserService(
            WorkManagementContext context,
            IHttpContextAccessor httpContextAccessor,
            IRoleMapper roleMapper,
            IUserMapper userMapper
        )
        {
            _context = context;
            _roleMapper = roleMapper;
            _userMapper = userMapper;
            this.httpContextAccessor = httpContextAccessor;
        }

        public async Task<bool> CheckValidUserAsync(UserDTO userDTO)
        {
            var user = await FindUserByUsernameAsync(userDTO.Username);
            return user != null && BCrypt.Net.BCrypt.Verify(userDTO.Password, user.PasswordHash);
        }

        public async Task<User?> FindUserByUsernameAsync(string usernameOrEmail)
        {
            return await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Include(u => u.Employee)
                .Where(u => u.Username == usernameOrEmail)
                .SingleOrDefaultAsync();
        }

        public async Task<Role> GetAvailableRoleAsync(string roleName)
        {
            return await _context.Roles
                .Where(r => r.RoleName.ToLower() == roleName.ToLower())
                .FirstAsync();
        }

        public async Task<User> GetCurrentUserAsync()
        {
            var username = httpContextAccessor.HttpContext?.User.Claims
               .Where(c => c.Type == JWTClaims.USERNAME).Select(c => c.Value)
               .SingleOrDefault();
            if (username == null)
                throw new IllegalArgumentException("User is not existed in current context.");

            var user = await FindUserByUsernameAsync(username);
            if (user == null)
                throw new IllegalArgumentException($"User {username} is not existed in system.");

            return user;
        }

        public async Task ResetPasswordAsync(int userId, ResetPasswordDTO resetPasswordDTO)
        {
            if (resetPasswordDTO.NewPassword != resetPasswordDTO.RepeatNewPassword)
                throw new IllegalArgumentException("Incorrect authentication password.");

            var user = await _context.Users.Where(u => u.Id == userId).SingleOrDefaultAsync();
            if (user == null)
                throw new IllegalArgumentException($"Account '{resetPasswordDTO.Id}' is not existed.");

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(resetPasswordDTO.NewPassword);
            _context.Update(user);
            await _context.SaveChangesAsync();
        }

        public async Task<PagedList<UserInfoDTO>> SearchAsync(SearchParameter searchParams)
        {
            var query = _context.Users.Include(u => u.Employee)
                    .Include(u => u.UserRoles).ThenInclude(ur => ur.Role)
                .Where(u => u.IsDeleted == false)
                .SelectMany(u => u.UserRoles, (u, ur) => new { u, ur })
                .Select(x => _userMapper.MapToUserInfoDTO(x.u));

            var userInfoPage = await PagedList<UserInfoDTO>.ToPagedListAsync(query, searchParams.PageNumber, searchParams.PageSize);
            _logger.Info($"Page '{userInfoPage.CurrentPage}' with '{userInfoPage.PageSize}' Employee has been returned.");
            return userInfoPage;
        }

        public async Task<PagedList<UserInfoDTO>> GetSearchAsync(UserSearchParameter userSearchParams)
        {
            var query =  _context.Users
                .Include(u => u.Employee)
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Where(u => u.IsDeleted == false)
                .SelectMany(u => u.UserRoles, (u, ur) => new
                {
                    User = u,
                    RoleName = ur.Role.RoleName
                })
                .Select(x => new
                {
                    x.User.Id,
                    x.User.Username,
                    EmployeeFullName = x.User.Employee.FullName,
                    RoleName = x.RoleName,
                    x.User.IsLocked,
                    UserEntity = x.User
                });

            if (!string.IsNullOrWhiteSpace(userSearchParams.Username))
                query = query.Where(p => EF.Functions.Like(p.Username, $"%{userSearchParams.Username}%"));

            if (!string.IsNullOrWhiteSpace(userSearchParams.Role))
                query = query.Where(p => EF.Functions.Like(p.RoleName, $"%{userSearchParams.Role}%"));

            if (!string.IsNullOrWhiteSpace(userSearchParams.IsLocked))
            {
                bool isLocked = userSearchParams.IsLocked == "1";
                query = query.Where(p => p.IsLocked == isLocked);
            }

            var userEntities = await query.Select(x => x.UserEntity).ToListAsync();

            //IQueryable<UserInfoDTO> result = userEntities
            //    .Select(u => _userMapper.MapToUserInfoDTO(u))
            //    .AsQueryable();

            //var userPage = await PagedList<UserInfoDTO>.ToPagedListAsync(
            //    result,
            //    userSearchParams.PageNumber,
            //    userSearchParams.PageSize
            //);



            var result = userEntities
                .Select(u => _userMapper.MapToUserInfoDTO(u))
                .AsQueryable();

            var userPage = PagedList<UserInfoDTO>.ToPagedList(
                result,
                userSearchParams.PageNumber,
                userSearchParams.PageSize
            );


            _logger.Info($"Page '{userPage.CurrentPage}' with '{userPage.PageSize}' users returned.");
            return userPage;
        }

        public async Task<UserInfoDTO> GetInfoUserByIdAsync(int userId)
        {
            var employee = await _context.Users
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .Include(u => u.Employee)
                .Where(d => d.Id == userId)
                .SingleOrDefaultAsync();

            if (employee == null)
                throw new IllegalArgumentException("Project is not exist.");

            return _userMapper.MapToUserInfoDTO(employee);
        }

        public async Task<int> CreateUserAsync(UserCreateDTO userCreateDTO)
        {
            var currentUser = await GetCurrentUserAsync();
            var employee = await _context.Employees.FindAsync(userCreateDTO.EmployeeId);

            var userByUsername = await FindUserByUsernameAsync(userCreateDTO.Username);
            if (userByUsername != null)
                throw new IllegalArgumentException("User is exist");

            var user = new User()
            {
                Username = userCreateDTO.Username,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(userCreateDTO.Password),
                IsLocked = false,
                ReasonLock = userCreateDTO.ReasonLock,
                CreatedBy = currentUser.Id,
                CreatedDate = DateTime.Now,
                IsDeleted = false,
                Employee = employee,
            };

            var userRole = new UserRole { User = user };
            var role = await _context.Roles.Where(r => r.Id == userCreateDTO.RoleId).FirstAsync();
            userRole.Role = role;

            await _context.Users.AddAsync(user);
            await _context.UserRoles.AddAsync(userRole);
            await _context.SaveChangesAsync();

            return user.Id;
        }

        public async Task<int> UpdateUserByIdAsync(int userId, UserUpdateDTO userUpdateDTO)
        {
            var userUpdate = await _context.Users
                .Where(n => n.Id == userId)
                .SingleOrDefaultAsync();

            if (userUpdate == null)
                throw new IllegalArgumentException("User not exist");

            var currentUser = await GetCurrentUserAsync();

            var userRoleUpdate = await _context.UserRoles
                .Where(n => n.Id == userId)
                .SingleOrDefaultAsync();

            if (userRoleUpdate != null)
            {
                userRoleUpdate.RoleId = userUpdateDTO.RoleId;
            }

            userUpdate.IsLocked = userUpdateDTO.IsLocked;
            userUpdate.ReasonLock = userUpdateDTO.ReasonLock;
            userUpdate.UpdatedBy = currentUser.Id;
            userUpdate.UpdatedDate = DateTime.Now;

            _context.Update(userUpdate);
            await _context.SaveChangesAsync();
            return userId;
        }

        public async Task ChangePasswordAsync(ChangePasswordDTO changePasswordDTO)
        {
            var user = await GetCurrentUserAsync();

            if (changePasswordDTO.NewPassword != changePasswordDTO.RepeatNewPassword)
                throw new IllegalArgumentException("Incorrect authentication password.");

            if (!BCrypt.Net.BCrypt.Verify(changePasswordDTO.OldPassword, user.PasswordHash))
                throw new IllegalArgumentException("Password is incorrect.");

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(changePasswordDTO.NewPassword);
            _context.Update(user);
            await _context.SaveChangesAsync();
        }

        public async Task<int> DeleteAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                throw new IllegalArgumentException("User not exist");

            user.IsDeleted = true;
            await _context.SaveChangesAsync();
            return userId;
        }

        public async Task LockUserAsync(int userId, UserLockDTO userLockDTO)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                throw new IllegalArgumentException("User not exist");

            user.IsLocked = true;
            user.ReasonLock = userLockDTO.ReasonLock;
            await _context.SaveChangesAsync();
        }

        public async Task UnLockUserAsync(int userId)
        {
            var user = await _context.Users.FindAsync(userId);
            if (user == null)
                throw new IllegalArgumentException("User not exist");

            user.IsLocked = false;
            user.ReasonLock = null;
            await _context.SaveChangesAsync();
        }
    }
}
