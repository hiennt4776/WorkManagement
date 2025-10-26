using System.Text.Json.Serialization;
using WorkManagement.Pagination;

namespace WorkManagement.DTOs
{
    public class UserDTO
    {
        public string Username { get; set; }
        public string Password { get; set; }

        public UserDTO(string username, string password)
        {
            Username = username;
            Password = password;
        }
        public UserDTO() { }
    }
    public class CurrentUserDTO
    {
        public string Id { get; set; }
        public string Username { get; set;}

        public string Fullname { get; set; }
     
        public string[] Roles { get; set; }

        public CurrentUserDTO(string id ,string username,  string[] roles, string fullname)
        {
            Id = id;
            Username = username;
            Roles = roles;
            Fullname = fullname;
        }

        public CurrentUserDTO()
        {
        }
    }
    public class UserInfoDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("username")]
        public string Username { get; set;}


        [JsonPropertyName("employee")]
        public EmployeeViewDTO? Employee { get; set; }

        [JsonPropertyName("role")]
        public RoleDTO Role { get; set; }
        [JsonPropertyName("isLocked")]
        public bool IsLocked { get; set; }
        [JsonPropertyName("reasonLock")]
        public string ReasonLock { get; set; }
        
    }


    public class UserCreateDTO
    {

        [JsonPropertyName("username")]
        public string Username { get; set; }

        [JsonPropertyName("password")]
        public string Password { get; set; }

        [JsonPropertyName("employeeId")]
        public int EmployeeId { get; set; }

        [JsonPropertyName("roleId")]
        public int RoleId { get; set; }
        [JsonPropertyName("isLocked")]
        public bool IsLocked { get; set; }
        [JsonPropertyName("reasonLock")]
        public string ReasonLock { get; set; }

    }
    public class UserUpdateDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }

        [JsonPropertyName("roleId")]
        public int RoleId { get; set; }
        [JsonPropertyName("isLocked")]
        public bool IsLocked { get; set; }
        [JsonPropertyName("reasonLock")]
        public string ReasonLock { get; set; }

    }
    public class ChangePasswordDTO
    {
    
        [JsonPropertyName("oldPassword")]
        public string OldPassword { get; set; }
        [JsonPropertyName("newPassword")]
        public string NewPassword { get; set; }
        [JsonPropertyName("repeatNewPassword")]
        public string RepeatNewPassword { get; set; }
    }

    public class ResetPasswordDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("newPassword")]
        public string NewPassword { get; set; }
        [JsonPropertyName("repeatNewPassword")]
        public string RepeatNewPassword { get; set; }
    }

    public class UserLockDTO
    {
        [JsonPropertyName("idUser")]
        public int Id { get; set; }
        [JsonPropertyName("reasonLock")]
        public string ReasonLock { get; set; }
    }
    public class UserSearchParameter : SearchParameter
    {
        public string? Username { get; set; }
        public string? Role { get; set; }
        public string? IsLocked { get; set; }
    }

    
}
