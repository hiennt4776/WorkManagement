using Azure;
using log4net;
using Microsoft.EntityFrameworkCore;
using WorkManagement.Constants;
using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Mapper;
using WorkManagement.Mappers;
using WorkManagement.Models;
using WorkManagement.Pagination;
using System.Threading.Tasks;

namespace WorkManagement.Services
{
    public interface IProjectService
    {
        Task<PagedList<ProjectViewDTO>> SearchAsync(SearchParameter searchParams);
        Task<PagedList<ProjectViewDTO>> GetSearchAsync(ProjectSearchParameter projectSearchParams);
        Task<int> AddAsync(ProjectCreateDTO project);
        Task<int> UpdateAsync(int projectId, ProjectEditDTO projectEditDTO);
        Task<int> DeleteAsync(int projectId);
        Task<ProjectViewDTO> GetAsync(int projectId);
    }

    public class ProjectService : IProjectService
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(ProjectService));
        private readonly WorkManagementContext _context;
        private readonly IProjectMapper _projectMapper;
        private readonly IUserService _userService;

        public ProjectService(WorkManagementContext context,
            IProjectMapper projectMapper,
            IUserService userService)
        {
            _context = context;
            _projectMapper = projectMapper;
            _userService = userService;
        }

        public async Task<int> AddAsync(ProjectCreateDTO projectDTO)
        {
            var managementProject = await _context.Employees.FindAsync(projectDTO.ManagementId);
            var currentUser = await _userService.GetCurrentUserAsync();

            var project = new Project()
            {
                ProjectName = projectDTO.ProjectName,
                Description = projectDTO.Description,
                StartDate = projectDTO.StartDate,
                EndDate = projectDTO.EndDate,
                Budget = projectDTO.Budget,
                Status = projectDTO.Status,
                Management = managementProject,
                CreatedBy = currentUser.Id,
                CreatedDate = DateTime.Now,
                IsDeleted = false
            };

            foreach (var n in projectDTO.ProjectStaffs
                .Where(n => n != null && n.EmployeeId != 0)
                .Select(n => new { Employee = _context.Employees.Find(n.EmployeeId) }))
            {
                project.ProjectStaffs.Add(new ProjectStaff()
                {
                    Project = project,
                    Employee = n.Employee,
                    CreatedDate = DateTime.Now,
                    CreatedBy = currentUser.Id,
                    IsDeleted = false
                });
            }

            var createdProject = await _context.Projects.AddAsync(project);
            await _context.SaveChangesAsync();
            return createdProject.Entity.Id;
        }

        public async Task<ProjectViewDTO> GetAsync(int projectId)
        {
            var project = await _context.Projects
                .Include(d => d.Management)
                .Include(d => d.Documents)
                .Include(d => d.ProjectStaffs.Where(dn => dn.IsDeleted == false))
                    .ThenInclude(dn => dn.Employee)
                .Where(d => d.Id == projectId)
                .SingleOrDefaultAsync();

            if (project == null)
            {
                throw new IllegalArgumentException("Project is not exist.");
            }

            return _projectMapper.ToProjectViewDTO(project);
        }

        public async Task<PagedList<ProjectViewDTO>> SearchAsync(SearchParameter searchParams)
        {
            var projectPage =
                await PagedList<ProjectViewDTO>.ToPagedListAsync(
                    _context.Projects
                        .Include(p => p.Management)
                        .Include(p => p.ProjectStaffs.Where(pe => pe.IsDeleted == false))
                            .ThenInclude(e => e.Employee)
                        .Where(p => p.IsDeleted == false)
                        .Select(p => _projectMapper.ToProjectViewDTO(p)),
                    searchParams.PageNumber,
                    searchParams.PageSize
                );

            _logger.Info($"Page '{projectPage.CurrentPage}' with '{projectPage.PageSize}' Project has been returned.");
            return projectPage;
        }

        public async Task<PagedList<ProjectViewDTO>> GetSearchAsync(ProjectSearchParameter projectSearchParameter)
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var currentUserRole =  currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;
            var currentEmployee = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == currentUser.EmployeeId);

            IQueryable<Project> query = _context.Projects.Where(d => d.IsDeleted == false);

            if (string.IsNullOrEmpty(projectSearchParameter.ProjectName))
            {
                if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                                 || ur.Role.RoleName == UserRoleValue.DIRECTOR))
                {
                    query = _context.Projects.Include(p => p.Management)
                                             .Where(d => d.IsDeleted == false);
                }
                else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
                {
                    query = _context.Projects.Include(p => p.Management)
                                             .Where(d => d.ManagementId == currentEmployee.Id && d.IsDeleted == false);
                }
                else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
                {
                    query = _context.Projects
                        .Where(p => p.ProjectStaffs.Any(pe => pe.EmployeeId == currentEmployee.Id))
                        .Include(p => p.ProjectStaffs).ThenInclude(pe => pe.Employee)
                        .Include(p => p.Management)
                        .Where(d => d.IsDeleted == false);
                }
                else
                {
                    throw new IllegalArgumentException("User role not supported.");
                }
            }
            else
            {
                query = _context.Projects
                    .Where(p => EF.Functions.Like(p.ProjectName, $"%{projectSearchParameter.ProjectName}%"))
                    .Include(p => p.Management)
                    .Include(pe => pe.ProjectStaffs.Where(pe => pe.IsDeleted == false))
                    .Include(d => d.ProjectStaffs.Where(pe => pe.IsDeleted == false))
                    .Where(p => p.IsDeleted == false);
            }

            // Filter status
            if (!string.IsNullOrEmpty(projectSearchParameter.Status))
                query = query.Where(q => q.Status == projectSearchParameter.Status);

            // Filter From
            if (projectSearchParameter.From != null)
            {
                var fromDate = DateOnly.FromDateTime(projectSearchParameter.From.Value);
                query = query.Where(q => q.StartDate.HasValue && q.StartDate.Value >= fromDate);
            }

            // Filter To
            if (projectSearchParameter.To != null)
            {
                var toDate = DateOnly.FromDateTime(projectSearchParameter.To.Value);
                query = query.Where(q => q.StartDate.HasValue && q.StartDate.Value <= toDate);
            }

            var projectPage = await PagedList<ProjectViewDTO>.ToPagedListAsync(
                query.Include(d => d.ProjectStaffs.Where(dn => dn.IsDeleted == false))
                     .ThenInclude(dtnv => dtnv.Employee)
                     .Include(d => d.ProjectStaffs)
                     .Where(d => d.IsDeleted == false)
                     .Select(d => _projectMapper.ToProjectViewDTO(d)),
                projectSearchParameter.PageNumber,
                projectSearchParameter.PageSize);

            _logger.Info($"Page '{projectPage.CurrentPage}' with '{projectPage.PageSize}' Project has been returned.");

            return projectPage;
        }


        public async Task<int> UpdateAsync(int projectId, ProjectEditDTO projectEditDTO)
        {
            var project = await _context.Projects
                .Include(d => d.ProjectStaffs)
                .Where(d => d.Id == projectId)
                .SingleOrDefaultAsync();

            if (project == null)
            {
                throw new IllegalArgumentException("Project not exist.");
            }

            var currentUser = _userService.GetCurrentUserAsync();
            project.Management = await _context.Employees.FindAsync(projectEditDTO.ManagementId);

            project.ProjectName = projectEditDTO.ProjectName;
            project.Description = projectEditDTO.Description;
            project.StartDate = projectEditDTO.StartDate;
            project.EndDate = projectEditDTO.EndDate;
            project.Budget = projectEditDTO.Budget;
            project.Status = projectEditDTO.Status;
            project.UpdatedDate = DateTime.Now;
            project.UpdatedBy = currentUser.Id;

            foreach (var projectEmployees in project.ProjectStaffs)
            {
                projectEmployees.IsDeleted = true;
                projectEmployees.UpdatedDate = DateTime.Now;
                projectEmployees.UpdatedBy = currentUser.Id;
                _context.ProjectStaffs.Update(projectEmployees);
                await _context.SaveChangesAsync();
            }

            foreach (var n in projectEditDTO.ProjectStaffs
                .Where(n => n != null && n.EmployeeId != 0)
                .Select(n => new { Employee = _context.Employees.Find(n.EmployeeId) }))
            {
                project.ProjectStaffs.Add(new ProjectStaff()
                {
                    Project = project,
                    Employee = n.Employee,
                    CreatedDate = DateTime.Now,
                    CreatedBy = currentUser.Id,
                    IsDeleted = false
                });
            }

            _context.Projects.Update(project);
            await _context.SaveChangesAsync();
            return projectId;
        }

        public async Task<int> DeleteAsync(int projectId)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null)
            {
                throw new IllegalArgumentException("Project not exist");
            }

            int countTask = await _context.Tasks
                .CountAsync(e => e.ProjectId == projectId && e.IsDeleted == false);
            if (countTask > 0)
            {
                throw new IllegalArgumentException("Project is being used");
            }

            project.UpdatedDate = DateTime.Now;
            project.UpdatedBy = _userService.GetCurrentUserAsync().Id;
            project.IsDeleted = true;

            await _context.SaveChangesAsync();
            return projectId;
        }
    }
}
