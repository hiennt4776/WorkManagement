using System.Text.Json.Serialization;
using WorkManagement.Models;


namespace WorkManagement.DTOs
{

        public class ProjectStaffInsertDTO
        {
            [JsonPropertyName("employeeId")]
            public int EmployeeId { get; set; }
          
        }

    public class ProjectStaffUpdateDTO : ProjectStaffInsertDTO
    {
        [JsonPropertyName("id")]
        public int? Id { get; set; }
    }

    public class ProjectStaffViewDTO
    {
            [JsonPropertyName("id")]
            public int Id { get; set; }
            [JsonPropertyName("employee")]
            public EmployeeDTO Employee { get; set; }
        }
    }
