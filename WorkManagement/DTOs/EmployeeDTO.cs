using WorkManagement.Models;
using WorkManagement.Pagination;
using System.Text.Json.Serialization;


namespace WorkManagement.DTOs
{
    public class EmployeeDTO
    {
        [JsonPropertyName("id")]
        public int? Id { get; set; }
        [JsonPropertyName("fullName")]
        public string FullName { get; set; }

        [JsonPropertyName("gender")]
        public bool Gender { get; set; }

        [JsonPropertyName("email")]
        public string Email { get; set; }



        [JsonPropertyName("address")]
        public string Address { get; set; }

        [JsonPropertyName("phoneNumber")]

        public string PhoneNumber { get; set; }
        [JsonPropertyName("jobStatus")]
        public string JobStatus { get; set; }
        [JsonPropertyName("dateOfBirth")]
        public DateOnly? DateOfBirth { get; set; }



        [JsonPropertyName("salary")]
        public decimal? Salary { get; set; }

        
        [JsonPropertyName("departmentId")]
        public int? DepartmentId { get; set; }
       
        [JsonPropertyName("isDeleted")]
        public bool? IsDeleted { get; set; }
        [JsonPropertyName("department")]
        public DepartmentDTO Department { get; set; }
    }

    public class EmployeeViewDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("fullName")]
        public string FullName { get; set; }

        [JsonPropertyName("gender")]
        public bool? Gender { get; set; }


        [JsonPropertyName("email")]
        public string Email { get; set; }


        [JsonPropertyName("address")]
        public string Address { get; set; }


        [JsonPropertyName("phoneNumber")]
        public string PhoneNumber { get; set; }

        [JsonPropertyName("jobStatus")]
        public string JobStatus { get; set; }

        [JsonPropertyName("dateOfBirth")]
        public DateOnly? DateOfBirth { get; set; }
        [JsonPropertyName("salary")]
        public decimal? Salary { get; set; }

        [JsonPropertyName("department")]
        public DepartmentDTO Department { get; set; }

    }

    public class EmployeeCreateDTO
    {

        [JsonPropertyName("username")]
        public string Username { get; set; }

        [JsonPropertyName("password")]
        public string Password { get; set; }

        [JsonPropertyName("roleId")]
        public int? RoleId { get; set; }

        [JsonPropertyName("fullName")]
        public string FullName { get; set; }

        [JsonPropertyName("gender")]
        public bool? Gender { get; set; }

        [JsonPropertyName("email")]
        public string Email { get; set; }

        [JsonPropertyName("address")]
        public string Address { get; set; }

        [JsonPropertyName("phoneNumber")]
        public string PhoneNumber { get; set; }
        [JsonPropertyName("jobStatus")]
        public string JobStatus { get; set; }
        [JsonPropertyName("dateOfBirth")]
        public DateOnly? DateOfBirth { get; set; }
        [JsonPropertyName("salary")]
        public decimal? Salary { get; set; }
        [JsonPropertyName("departmentId")]
        public int? DepartmentId { get; set; }
   
    }

    public class EmployeeUpdateDTO
    {
        [JsonPropertyName("id")]
        public int? Id { get; set; }

        [JsonPropertyName("fullName")]
        public string FullName { get; set; }

        [JsonPropertyName("gender")]
        public bool? Gender { get; set; }

        [JsonPropertyName("email")]
        public string Email { get; set; }

        [JsonPropertyName("address")]
        public string Address { get; set; }

        [JsonPropertyName("phoneNumber")]

        public string PhoneNumber { get; set; }
        [JsonPropertyName("jobStatus")]
        public string JobStatus { get; set; }
        [JsonPropertyName("dateOfBirth")]
        public DateOnly? DateOfBirth { get; set; }
        [JsonPropertyName("salary")]
        public decimal? Salary { get; set; }
        [JsonPropertyName("departmentId")]
        public int? DepartmentId { get; set; }

    }

    public class EmployeeUpdateByUserIdDTO
    {
        [JsonPropertyName("id")]
        public int? Id { get; set; }


        [JsonPropertyName("email")]
        public string Email { get; set; }
        [JsonPropertyName("phoneNumber")]
        public string PhoneNumber { get; set; }
        [JsonPropertyName("address")]
        public string Address { get; set; }

    }



    public class EmployeeSearchParameter : SearchParameter
    {
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Address { get; set; }
        public string? PhoneNumber { get; set; }
        public string? JobStatus { get; set; }
    }




}
