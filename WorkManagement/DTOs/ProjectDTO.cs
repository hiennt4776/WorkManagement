using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using WorkManagement.Pagination;

namespace WorkManagement.DTOs
{
    public class ProjectCreateDTO
    {
        [JsonPropertyName("projectName")]
        public string ProjectName { get; set; }
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("endDate")]
        public DateOnly? EndDate { get; set; }


        [JsonPropertyName("budget")]
        public decimal? Budget { get; set; }

        [JsonPropertyName("status")]
        public string Status { get; set; }

        [JsonPropertyName("managementId")]
        public int? ManagementId { get; set; }


        [JsonPropertyName("projectStaffs")]
        public ProjectStaffInsertDTO[] ProjectStaffs { get; set; }


      
    }
    public class ProjectEditDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("projectName")]
        public string ProjectName { get; set; }
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("endDate")]
        public DateOnly? EndDate { get; set; }


        [JsonPropertyName("budget")]
        public decimal? Budget { get; set; }

        [JsonPropertyName("status")]
        public string Status { get; set; }

        [JsonPropertyName("managementId")]
        public int? ManagementId { get; set; }

        [JsonPropertyName("projectStaffs")]
        public ProjectStaffUpdateDTO[] ProjectStaffs { get; set; }

    }
 

    public class ProjectViewDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("projectName")]
        public string ProjectName { get; set; }
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("endDate")]
        public DateOnly? EndDate { get; set; }


        [JsonPropertyName("budget")]
        public decimal? Budget { get; set; }

        [JsonPropertyName("status")]
        public string Status { get; set; }

        [JsonPropertyName("management")]
        public EmployeeDTO? Management { get; set; }

        [JsonPropertyName("projectStaffs")]
        public ProjectStaffViewDTO[]? ProjectStaffs { get; set; }

        public ICollection<DocumentDTO> Documents { get; set; }
    }

    public class ProjectSearchParameter : SearchParameter
    {
        public string? ProjectName { get; set; }
        public string? Status { get; set; }
        public DateOnly? StartDate { get; set; }

    }


}
