using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Models;
using Riok.Mapperly.Abstractions;

namespace WorkManagement.Mapper
{
    public interface IProjectMapper
    {
        public ProjectViewDTO ToProjectViewDTO(Project project);
    }

    [Mapper]
    public partial class ProjectMapper : IProjectMapper
    {
        [UseMapper]

        private readonly IEmployeeMapper _employeeMapper = new EmployeeMapper();

        [MapProperty(nameof(project.ProjectStaffs), nameof(ProjectViewDTO.ProjectStaffs), Use = nameof(MapProjectStaffs))]
        public partial ProjectViewDTO ToProjectViewDTO(Project project);
        [UserMapping]
        private ProjectStaffViewDTO[]? MapProjectStaffs(ICollection<ProjectStaff> projectStaffs)
        {
            return projectStaffs.Select(pe => new ProjectStaffViewDTO()
            {
                Id = pe.Id,
                Employee = _employeeMapper.From(pe.Employee)
            }).ToArray();
        }
    }
}

