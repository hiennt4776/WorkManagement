using Riok.Mapperly.Abstractions;
using WorkManagement.DTOs;
using WorkManagement.Mapper;
using WorkManagement.Models;

namespace WorkManagement.Mappers
{
    public interface IUserMapper
    {
        CurrentUserDTO From(User user);

        UserInfoDTO MapToUserInfoDTO(User user);
    }

    [Mapper]
    public partial class UserMapper : IUserMapper
    {
        [MapProperty(nameof(User.Id), nameof(CurrentUserDTO.Id))]
        [MapProperty(nameof(User.Employee.FullName), nameof(CurrentUserDTO.Fullname))]
        [MapProperty(nameof(User.UserRoles), nameof(CurrentUserDTO.Roles), Use = nameof(MapRoles))]
        public partial CurrentUserDTO From(User user);

        // Map Roles từ UserRoles sang string[]
        private string[] MapRoles(ICollection<UserRole> userRoles)
        {
            return userRoles.Select(ur => ur.Role.RoleName).ToArray();
        }

        // Sử dụng RoleMapper để map Role -> RoleDTO
        [UseMapper]
        private readonly IRoleMapper _roleMapper = new RoleMapper();

        // Tự viết mapping thủ công cho User -> UserInfoDTO
        // Không dùng Mapperly generate => Bỏ "partial" và bỏ attribute Mapperly
        public UserInfoDTO MapToUserInfoDTO(User user)
        {
            if (user == null)
                return null;

            return new UserInfoDTO
            {
                Id = user.Id,
                Username = user.Username,
                Employee = MapToEmployeeDTO(user.Employee),
                Role = user.UserRoles != null && user.UserRoles.Any()
                    ? _roleMapper.From(user.UserRoles.First().Role)
                    : null,
                IsLocked = user.IsLocked ?? false,
                ReasonLock = user.ReasonLock ,

            };
        }

        private EmployeeViewDTO MapToEmployeeDTO(Employee employee)
        {
            return new EmployeeViewDTO
            {
                Id = employee.Id,
                FullName = employee.FullName,
                Email = employee.Email,
                Address = employee.Address,
                Department = employee.Department != null ? new DepartmentDTO
                {
                    Id = employee.Department.Id,
                    DepartmentName = employee.Department.DepartmentName
                } : null,
                Gender = employee.Gender,
                PhoneNumber = employee.PhoneNumber,
                JobStatus = employee.JobStatus,
                DateOfBirth = employee.DateOfBirth,
                Salary = employee.Salary

            };
        }
    }
}
