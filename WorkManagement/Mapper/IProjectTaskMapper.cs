using Riok.Mapperly.Abstractions;
using System.ComponentModel.DataAnnotations.Schema;
using WorkManagement.DTOs;
using WorkManagement.Models;

namespace WorkManagement.Mapper
{
    public interface IProjectTaskMapper
    {
        ProjectTasksViewDTO ToProjectTaskViewDTO(Project project);
    }

    [Mapper]
    public partial class ProjectTaskMapper : IProjectTaskMapper
    {
        // Mapper cho Employee
        [UseMapper]
        private readonly IEmployeeMapper _employeeMapper = new EmployeeMapper();

        // Ánh xạ Project → ProjectTasksViewDTO
        [MapProperty(nameof(Project.Tasks), nameof(ProjectTasksViewDTO.ProjectTasks), Use = nameof(MapProjectTasks))]
        public partial ProjectTasksViewDTO ToProjectTaskViewDTO(Project project);

        // Tự ánh xạ danh sách Task sang ListTasksViewDTO
        [UserMapping]
        private ListTasksViewDTO[]? MapProjectTasks(ICollection<Models.Task> tasks)
        {
            if (tasks == null || tasks.Count == 0)
                return Array.Empty<ListTasksViewDTO>();

            return tasks.Select(t => new ListTasksViewDTO
            {
                Id = t.Id,
                Title = t.Title,
                Description = t.Description,
                AssignedTo = t.AssignedToNavigation != null
                    ? _employeeMapper.From(t.AssignedToNavigation)
                    : null,
                AssignedBy = t.AssignedByNavigation != null
                    ? _employeeMapper.From(t.AssignedByNavigation)
                    : null,
                StartDate = t.StartDate,
                DueDate = t.DueDate,
                CompletedDate = t.CompletedDate,
                Status = t.Status,
                Priority = t.Priority
            }).ToArray();
        }
    }
}
