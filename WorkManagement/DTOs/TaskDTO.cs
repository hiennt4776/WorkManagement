using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using WorkManagement.Models;
using WorkManagement.Pagination;
//using static WorkManagement.DTOs.ProjectTasksDTO;

namespace WorkManagement.DTOs
{

    public class TaskDTO
    {
        [JsonPropertyName("id")]
        public int? Id { get; set; }
        [JsonPropertyName("projectId")]
        public int? ProjectId { get; set; }
        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonPropertyName("assignedTo")]
        public int? AssignedTo { get; set; }
        [JsonPropertyName("assignedBy")]
        public int? AssignedBy { get; set; }
        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("dueDate")]
        public DateOnly? DueDate { get; set; }
        [JsonPropertyName("reason")]
        public string Reason { get; set; }
        [JsonPropertyName("completedDate")]
        public DateOnly? CompletedDate { get; set; }
        [JsonPropertyName("status")]
        public string Status { get; set; }
        [JsonPropertyName("priority")]
        public string Priority { get; set; }
        [JsonPropertyName("createdDate")]
        public DateTime CreatedDate { get; set; }
        [JsonPropertyName("createdBy")]
        public string CreatedBy { get; set; }
        [JsonPropertyName("updatedDate")]
        public DateTime? UpdatedDate { get; set; }
        [JsonPropertyName("updatedBy")]
        public string UpdatedBy { get; set; }
        [JsonPropertyName("isDeleted")]
        public bool IsDeleted { get; set; }
    }


    public class TaskViewDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("project")]
        public ProjectViewDTO Project { get; set; }

        [JsonPropertyName("title")]
        public string Title { get; set; }

        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("dueDate")]
        public DateOnly? DueDate { get; set; }

        [JsonPropertyName("reason")]
        public string Reason { get; set; }

        [JsonPropertyName("result")]
        public string Result { get; set; }

        [JsonPropertyName("priority")]
        public string Priority { get; set; }

        [JsonPropertyName("completedDate")]
        public string CompletedDate { get; set; }

        [JsonPropertyName("status")]
        public string Status { get; set; }

        [JsonPropertyName("evaluate")]
        public string Evaluate { get; set; }
    

        [JsonPropertyName("assignedTo")]
        public EmployeeDTO? AssignedToNavigation { get; set; }

        [JsonPropertyName("assignedBy")]
        public EmployeeDTO? AssignedByNavigation { get; set; }

       
    }

    public class TaskSearchParameter : SearchParameter
    {
        public string? Title { get; set; }
        public string? Status { get; set; }
        public string? Priority { get; set; }
        public DateOnly? StartDate { get; set; }

    }

    public class TaskCreateDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }


        [JsonPropertyName("projectId")]
        public int? projectId { get; set; }

        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("dueDate")]
        public DateOnly? DueDate { get; set; }


        [JsonPropertyName("budget")]
        public decimal? Budget { get; set; }

        [JsonPropertyName("priority")]
        public string Priority { get; set; }


        [JsonPropertyName("status")]
        public string Status { get; set; }


        [JsonPropertyName("assignedToId")]
        public int? AssignedToId { get; set; }
      
    }

    public class TaskEditDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }


        [JsonPropertyName("projectId")]
        public int? projectId { get; set; }

        [JsonPropertyName("title")]
        public string Title { get; set; }
        [JsonPropertyName("description")]
        public string Description { get; set; }
        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("dueDate")]
        public DateOnly? DueDate { get; set; }


        [JsonPropertyName("budget")]
        public decimal? Budget { get; set; }

        [JsonPropertyName("priority")]
        public string Priority { get; set; }


        [JsonPropertyName("status")]
        public string Status { get; set; }



        [JsonPropertyName("assignedToId")]
        public int? AssignedToId { get; set; }

    }


    public class TaskReportDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("reason")]
        public string Reason { get; set; }
        [JsonPropertyName("result")]
        public string Result { get; set; }


    }

    public class TaskCheckDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }
        [JsonPropertyName("status")]
        public string Status { get; set; }
        [JsonPropertyName("evaluate")]
        public string Evaluate { get; set; }
    }


    public class TaskTotalDTO
    {
        [JsonPropertyName("total")]
        public int Total { get; set; }
    }

    public class TaskDoneDTO
    {
        [JsonPropertyName("done")]
        public int Done { get; set; }

        [JsonPropertyName("donePercent")]
        public double DonePercent { get; set; }
    }

    public class TaskOverDueDTO
    {
        [JsonPropertyName("overdue")]
        public int Overdue { get; set; }

        [JsonPropertyName("overduePercent")]
        public double OverduePercent { get; set; }
    }

    public class TaskOnTimeDTO
    {
        [JsonPropertyName("onTime")]
        public int OnTime { get; set; }

        [JsonPropertyName("onTimePercent")]
        public double OnTimePercent { get; set; }
    }


    public class ProjectTaskChartDTO
    {
        [JsonPropertyName("name")]
        public string NameProject { get; set; }

        [JsonPropertyName("TO_DO")]
        public int TO_DO { get; set; }

        [JsonPropertyName("IN_PROGRESS")]
        public int IN_PROGRESS { get; set; }
        [JsonPropertyName("BLOCKED")]
        public int BLOCKED { get; set; }

        [JsonPropertyName("DONE")]
        public int DONE { get; set; }

        [JsonPropertyName("ARCHIVED")]
        public int ARCHIVED { get; set; }

    }


    public class TaskChartDTO
    {

        [JsonPropertyName("TO_DO")]
        public int TO_DO { get; set; }

        [JsonPropertyName("IN_PROGRESS")]
        public int IN_PROGRESS { get; set; }
        [JsonPropertyName("BLOCKED")]
        public int BLOCKED { get; set; }

        [JsonPropertyName("DONE")]
        public int DONE { get; set; }

        [JsonPropertyName("ARCHIVED")]
        public int ARCHIVED { get; set; }

    }


    public class TaskTimeLineDTO
    {

        [JsonPropertyName("id")]
        public int Id { get; set; }

        [JsonPropertyName("title")]
        public string Title { get; set; }

        [JsonPropertyName("assignedTo")]
        public string AssignedTo { get; set; }

        [JsonPropertyName("startDate")]
        public DateOnly? StartDate { get; set; }
        [JsonPropertyName("dueDate")]
        public DateOnly? DueDate { get; set; }
        [JsonPropertyName("priority")]
        public string Priority { get; set; }


        [JsonPropertyName("status")]
        public string Status { get; set; }

    }




}
