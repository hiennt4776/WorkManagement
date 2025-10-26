using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using WorkManagement.Models;
using WorkManagement.Pagination;

namespace WorkManagement.DTOs
{
    public class ProjectTasksViewDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("projectName")]
        public string? ProjectName { get; set; }
        [JsonPropertyName("status")]
        public string? Status { get; set; }
        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("endDate")]
        public DateOnly? EndDate { get; set; }
        public ListTasksViewDTO[] ? ProjectTasks { get; set; }
    }

    public class ListTasksViewDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonPropertyName("description")]
        public string Description { get; set; }

        [JsonPropertyName("assignedBy")]
        public EmployeeDTO AssignedBy { get; set; }

        [JsonPropertyName("assignedTo")]
        public EmployeeDTO AssignedTo { get; set; }


        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("dueDate")]
        public DateOnly? DueDate { get; set; }
        [JsonPropertyName("completedDate")]
        public DateOnly? CompletedDate { get; set; }
        [JsonPropertyName("status")]
        public string Status { get; set; }
        [JsonPropertyName("priority")]
        public string Priority { get; set; }


    }



}
