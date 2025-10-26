
using Azure;
using log4net;
using Microsoft.EntityFrameworkCore;
using System.Data;
using System.Numerics;
using System.Threading.Tasks;
using WorkManagement.Constants;
using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Mapper;
using WorkManagement.Models;
using WorkManagement.Pagination;
using static Microsoft.EntityFrameworkCore.DbLoggerCategory;
using static System.Runtime.InteropServices.JavaScript.JSType;

namespace WorkManagement.Services
{
    public interface ITaskService
    {
        Task<PagedList<ProjectTasksViewDTO>> SearchAsync(SearchParameter searchParams);
        Task<PagedList<ProjectTasksViewDTO>> GetSearchAsync(TaskSearchParameter taskSearchParameter);

        Task<List<EmployeeDTO>> GetAllStaffByProjectIdAsync(int projectId);
        Task<int> AddAsync(TaskCreateDTO task);

        Task<TaskViewDTO> GetAsync(int taskId);

        Task<int> UpdateAsync(int taskId, TaskEditDTO taskEditDTO);

        Task<List<ProjectViewDTO>> GetAllProjectByUserAsync();

        Task<int> ReportAsync(int taskId, TaskReportDTO taskReportDTO);
        Task<int> CheckAsync(int taskId, TaskCheckDTO taskCheckDTO);
        Task<int> DeleteAsync(int taskId);

        public Task<TaskTotalDTO> GetTaskTotalAsync();
        public Task<TaskDoneDTO> GetTaskDoneAsync();
        public Task<TaskOverDueDTO> GetTaskOverDueAsync();
        public Task<TaskOnTimeDTO> GetTaskOnTimeAsync();

        Task<List<ProjectTaskChartDTO>> GetProjectTaskChart();


        Task<TaskChartDTO> GetTaskChart();

        Task<List<TaskViewDTO>> GetTaskUpcomingDeadline();
        Task<List<TaskViewDTO>> GetTaskOverdue();
        Task<List<TaskTimeLineDTO>> GetTaskTimeLine();
    }

    public class TaskService : ITaskService
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(TaskService));
        private readonly WorkManagementContext _context;
        private readonly IProjectTaskMapper _projectTaskMapper;
        private readonly IProjectMapper _projectMapper;
        private readonly IEmployeeMapper _employeeMapper;
        private readonly ITaskMapper _taskMapper;
        private readonly IUserService _userService;

        public TaskService(
            WorkManagementContext context,
            IProjectTaskMapper projectTaskMapper,
            IProjectMapper projectMapper,
            IEmployeeMapper employeeMapper,
            ITaskMapper taskMapper,
            IUserService userService
         )
        {
            _context = context;
            _projectTaskMapper = projectTaskMapper;
            _projectMapper = projectMapper;
            _employeeMapper = employeeMapper;
            _taskMapper = taskMapper;
            _userService = userService;
        }

        public async Task<PagedList<ProjectTasksViewDTO>> SearchAsync(SearchParameter searchParams)
        {
            var currentUser = await _userService.GetCurrentUserAsync();

            var projectPage = await PagedList<ProjectTasksViewDTO>.ToPagedListAsync(
                _context.Projects
                    .Include(p => p.Tasks.Where(t => !t.IsDeleted))
                    .Where(p => p.IsDeleted != true)
                    .Select(p => _projectTaskMapper.ToProjectTaskViewDTO(p)),
                searchParams.PageNumber,
                searchParams.PageSize
            );

            _logger.Info($"Page '{projectPage.CurrentPage}' with '{projectPage.PageSize}' Project has been returned.");
            return projectPage;
        }

        public async Task<PagedList<ProjectTasksViewDTO>> GetSearchAsync(TaskSearchParameter taskSearchParameter)
        {


            var currentUser = await _userService.GetCurrentUserAsync();
            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;
            var currentEmployee = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == currentUser.EmployeeId);
            
            var roleNames = currentUser.UserRoles.Select(ur => ur.Role.RoleName).ToList();

            var query = BuildProjectQueryByRole(roleNames, currentEmployee?.Id);
            query = ApplyTaskFilters(query, taskSearchParameter);


            var projects = query
                  .Include(p => p.ProjectStaffs.Where(ps => ps.IsDeleted == false))
                  .ThenInclude(ps => ps.Employee)
                  .Where(p => p.IsDeleted == false)
                  .ToList();


            if (roleNames.Contains(UserRoleValue.STAFF))
            {
                foreach (var project in projects)
                {
                    project.Tasks = project.Tasks
                        .Where(t =>
                            !t.IsDeleted &&
                            (string.IsNullOrEmpty(taskSearchParameter.Title) ||
                                t.Title == taskSearchParameter.Title ||
                                t.Title.Contains(taskSearchParameter.Title, StringComparison.OrdinalIgnoreCase)) &&
                            (string.IsNullOrEmpty(taskSearchParameter.Status) || t.Status == taskSearchParameter.Status) &&
                            (string.IsNullOrEmpty(taskSearchParameter.Priority) || t.Priority == taskSearchParameter.Priority) &&
                            (!taskSearchParameter.From.HasValue ||
                                (t.StartDate.HasValue && t.StartDate.Value >= DateOnly.FromDateTime(taskSearchParameter.From.Value))) &&
                            (!taskSearchParameter.To.HasValue ||
                                (t.StartDate.HasValue && t.StartDate.Value <= DateOnly.FromDateTime(taskSearchParameter.To.Value))) &&
                            (t.AssignedTo == currentEmployee.Id)
                        )
                        .ToList();
                }
            }
            else
            {
                foreach (var project in projects)
                {
                    project.Tasks = project.Tasks
                        .Where(t =>
                            !t.IsDeleted &&
                            (string.IsNullOrEmpty(taskSearchParameter.Title) ||
                                t.Title == taskSearchParameter.Title ||
                                t.Title.Contains(taskSearchParameter.Title, StringComparison.OrdinalIgnoreCase)) &&
                            (string.IsNullOrEmpty(taskSearchParameter.Status) || t.Status == taskSearchParameter.Status) &&
                            (string.IsNullOrEmpty(taskSearchParameter.Priority) || t.Priority == taskSearchParameter.Priority) &&
                            (!taskSearchParameter.From.HasValue ||
                                (t.StartDate.HasValue && t.StartDate.Value >= DateOnly.FromDateTime(taskSearchParameter.From.Value))) &&
                            (!taskSearchParameter.To.HasValue ||
                                (t.StartDate.HasValue && t.StartDate.Value <= DateOnly.FromDateTime(taskSearchParameter.To.Value)))
                        )
                        .ToList();
                }
            }

            var projectedQuery = query.Select(p => _projectTaskMapper.ToProjectTaskViewDTO(p));

            var projectPage = await PagedList<ProjectTasksViewDTO>.ToPagedListAsync(
                projectedQuery,
                taskSearchParameter.PageNumber,
                taskSearchParameter.PageSize
            );
            _logger.Info($"Page '{projectPage.CurrentPage}' with '{projectPage.PageSize}' projects has been returned.");

            return projectPage;
        }

        private IQueryable<Project> BuildProjectQueryByRole(IEnumerable<string> roles, int? employeeId)
        {
            var baseQuery = _context.Projects.Where(p => !(p.IsDeleted ?? false));

            if (roles.Contains(UserRoleValue.ADMIN) || roles.Contains(UserRoleValue.DIRECTOR))
            {
                return baseQuery
                    .Include(p => p.Management)
                    .Include(p => p.Tasks.Where(t => !t.IsDeleted));
            }

            if (roles.Contains(UserRoleValue.MANAGER))
            {
                return baseQuery
                    .Include(p => p.Management)
                    .Include(p => p.Tasks.Where(t => !t.IsDeleted))
                    .Where(p => p.ManagementId == employeeId);
            }

            if (roles.Contains(UserRoleValue.STAFF))
            {
                return baseQuery
                    .Include(p => p.ProjectStaffs)
                        .ThenInclude(ps => ps.Employee)
                    .Include(p => p.Tasks.Where(t => !t.IsDeleted))
                    .Where(p => p.ProjectStaffs.Any(ps => ps.EmployeeId == employeeId));
            }

            throw new IllegalArgumentException("User role not supported.");
        }

        private IQueryable<Project> ApplyTaskFilters(IQueryable<Project> query, TaskSearchParameter param)
        {
            if (!string.IsNullOrEmpty(param.Title))
            {
                query = query.Where(p => p.Tasks.Any(t =>
                    t.Title == param.Title || EF.Functions.Like(t.Title, $"%{param.Title}%")));
            }

            if (!string.IsNullOrEmpty(param.Status))
            {
                query = query.Where(p => p.Tasks.Any(t => t.Status == param.Status));
            }

            if (!string.IsNullOrEmpty(param.Priority))
            {
                query = query.Where(p => p.Tasks.Any(t => t.Priority == param.Priority));
            }

            if (param.From.HasValue)
            {
                var fromDate = DateOnly.FromDateTime(param.From.Value);
                query = query.Where(p => p.Tasks.Any(t =>
                    t.StartDate.HasValue && t.StartDate.Value >= fromDate));
            }

            if (param.To.HasValue)
            {
                var toDate = DateOnly.FromDateTime(param.To.Value);
                query = query.Where(p => p.Tasks.Any(t =>
                    t.StartDate.HasValue && t.StartDate.Value <= toDate));
            }

            return query;
        }

        public async Task<List<EmployeeDTO>> GetAllStaffByProjectIdAsync(int projectId)
        {
            return await _context.ProjectStaffs
                .Where(pe => pe.ProjectId == projectId)
                .Select(pe => _employeeMapper.From(pe.Employee))
                .ToListAsync();
        }

        public async Task<int> AddAsync(TaskCreateDTO taskCreateDTO)
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var assignBy = await _context.Employees.FirstOrDefaultAsync(e => e.Id == currentUser.EmployeeId);
            var projectTask = await _context.Projects.FindAsync(taskCreateDTO.projectId);
            var assignTo = await _context.Employees.FirstOrDefaultAsync(e => e.Id == taskCreateDTO.AssignedToId);

            var task = new Models.Task()
            {
                Title = taskCreateDTO.Title,
                Description = taskCreateDTO.Description,
                StartDate = taskCreateDTO.StartDate,
                DueDate = taskCreateDTO.DueDate,
                Project = projectTask,
                Priority = taskCreateDTO.Priority,
                Status = taskCreateDTO.Status,
                AssignedByNavigation = assignBy,
                AssignedToNavigation = assignTo,
                IsDeleted = false,
                CreatedBy = currentUser.Id,
                CreatedDate = DateTime.Now
            };

            var createdTask = await _context.Tasks.AddAsync(task);
            await _context.SaveChangesAsync();
            return createdTask.Entity.Id;
        }

        public async Task<TaskViewDTO> GetAsync(int taskId)
        {
            var task = await _context.Tasks
                  .Include(d => d.Project)
                  .Include(d => d.AssignedByNavigation)
                  .Include(d => d.AssignedToNavigation)
                  .SingleOrDefaultAsync(d => d.Id == taskId);

            if (task == null)
            {
                throw new IllegalArgumentException("Task not exist");
            }

            return _taskMapper.From(task);
        }

        public async Task<int> UpdateAsync(int taskId, TaskEditDTO taskEditDTO)
        {
            var currentUser = _userService.GetCurrentUserAsync();

            var task = await _context.Tasks.FindAsync(taskId);
            var assignTo = await _context.Employees.FindAsync(taskEditDTO.AssignedToId);
            var projectTask = await _context.Projects.FindAsync(taskEditDTO.projectId);

            task.Title = taskEditDTO.Title;
            task.Description = taskEditDTO.Description;
            task.StartDate = taskEditDTO.StartDate;
            task.DueDate = taskEditDTO.DueDate;
            task.Project = projectTask;
            task.Priority = taskEditDTO.Priority;
            task.Status = taskEditDTO.Status;
            task.AssignedToNavigation = assignTo;
            task.IsDeleted = false;
            task.UpdatedDate = DateTime.Now;
            task.UpdatedBy = currentUser.Id;

            task.CompletedDate = taskEditDTO.Status == "DONE"
                ? DateOnly.FromDateTime(DateTime.Now)
                : null;

            _context.Tasks.Update(task);
            await _context.SaveChangesAsync();
            return taskId;
        }

        public async Task<List<ProjectViewDTO>> GetAllProjectByUserAsync()
        {

            var currentUser = await _userService.GetCurrentUserAsync();
            var assignBy = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == currentUser.EmployeeId);
            IQueryable<ProjectViewDTO> projects;

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {
                projects = _context.Projects
                    .Where(p => p.IsDeleted == false)
                    .Select(p => _projectMapper.ToProjectViewDTO(p));
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {
                projects = _context.Projects
                      .Where(p => p.Management == assignBy && p.IsDeleted == false)
                      .Select(p => _projectMapper.ToProjectViewDTO(p));
            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }

            return await projects.ToListAsync();
        }

        public async Task<int> ReportAsync(int taskId, TaskReportDTO taskReportDTO)
        {
            var currentUser = await _userService.GetCurrentUserAsync();

            var task = await _context.Tasks.FindAsync(taskId);
            task.Result = taskReportDTO.Result;
            task.Reason = taskReportDTO.Reason;
            task.UpdatedDate = DateTime.Now;
            task.UpdatedBy = currentUser.Id;

            _context.Tasks.Update(task);
            await _context.SaveChangesAsync();
            return taskId;
        }

        public async Task<int> CheckAsync(int taskId, TaskCheckDTO taskReportDTO)
        {
            var currentUser = await _userService.GetCurrentUserAsync();

            var task = await _context.Tasks.FindAsync(taskId);

            task.Evaluate = taskReportDTO.Evaluate;
            task.Status = taskReportDTO.Status;
            task.CompletedDate = taskReportDTO.Status == "DONE"
                ? DateOnly.FromDateTime(DateTime.Now)
                : null;

            _context.Tasks.Update(task);
            await _context.SaveChangesAsync();
            return taskId;
        }

        public async Task<int> DeleteAsync(int taskId)
        {
            var task = await _context.Tasks.FindAsync(taskId);
            if (task == null)
            {
                throw new IllegalArgumentException("Task not exist");
            }
            task.IsDeleted = true;
            await _context.SaveChangesAsync();
            return taskId;
        }

        ///

        public async Task<TaskTotalDTO> GetTaskTotalAsync()
        {

            var currentUser = await _userService.GetCurrentUserAsync();
            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                                || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {
                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                 && t.Project.IsDeleted == false
                 && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")
                 ).CountAsync();
                var result = new TaskTotalDTO()
                {
                    Total = totalTask
                };
                return result;
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {
                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                               && t.Project.IsDeleted == false && t.Project.ManagementId == currentUser.EmployeeId
                               && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")
                               ).CountAsync();
                var result = new TaskTotalDTO()
                {
                    Total = totalTask
                };
                return result;
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {
                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                 && t.Project.IsDeleted == false && t.AssignedTo == currentUser.EmployeeId
                 && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")
                 ).CountAsync();
                var result = new TaskTotalDTO()
                {
                    Total = totalTask
                };
                return result;
            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }

           
        }

        public async Task<TaskDoneDTO> GetTaskDoneAsync()
        {

            var currentUser = await _userService.GetCurrentUserAsync();
            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                                || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {
                var totalDone = await _context.Tasks.Where(t => t.IsDeleted == false
                   && t.Project.IsDeleted == false && t.Status == "DONE"
                   && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                    && t.Project.IsDeleted == false
                    && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();
                var result = new TaskDoneDTO()
                {
                    Done = totalDone,
                    DonePercent = Math.Round(((double)totalDone * 100 / totalTask), 2)
                };
                return result;
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {
                var totalDone = await _context.Tasks.Where(t => t.IsDeleted == false
                && t.Project.IsDeleted == false && t.Status == "DONE" && t.Project.ManagementId == currentUser.EmployeeId
                && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                    && t.Project.IsDeleted == false && t.Project.ManagementId == currentUser.EmployeeId
                    && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")
                    ).CountAsync();
                var result = new TaskDoneDTO()
                {
                    Done = totalDone,
                    DonePercent = Math.Round(((double)totalDone * 100 / totalTask), 2)
                };
                return result;
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {
                var totalDone = await _context.Tasks.Where(t => t.IsDeleted == false
                   && t.Project.IsDeleted == false && t.AssignedTo == currentUser.EmployeeId
                               && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                && t.Project.IsDeleted == false && t.AssignedTo == currentUser.EmployeeId
                               && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();
                var result = new TaskDoneDTO()
                {
                    Done = totalDone,
                    DonePercent = Math.Round(((double)totalDone * 100 / totalTask), 2)
                };

                return result;
            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }
        }


        public async Task<TaskOverDueDTO> GetTaskOverDueAsync()
        {

            var currentUser = await _userService.GetCurrentUserAsync();
            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                                || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {
                var totalOverdue = await _context.Tasks.Where(t => t.IsDeleted == false
                            && t.Project.IsDeleted == false && t.Status != "DONE" && t.DueDate <= DateOnly.FromDateTime(DateTime.Now)
                            && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                    && t.Project.IsDeleted == false
                    && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var result = new TaskOverDueDTO()
                {
                    Overdue = totalOverdue,

                    OverduePercent = Math.Round(((double)totalOverdue * 100 / totalTask), 2)

             
                };
                return result;
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {
                var totalOverdue = await _context.Tasks.Where(t => t.IsDeleted == false
                          && t.Project.IsDeleted == false && t.Status != "DONE" && t.DueDate <= DateOnly.FromDateTime(DateTime.Now) && t.Project.ManagementId == currentUser.EmployeeId
                          && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                    && t.Project.IsDeleted == false && t.Project.ManagementId == currentUser.EmployeeId
                    && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var result = new TaskOverDueDTO()
                {
                    Overdue = totalOverdue,
                    OverduePercent = Math.Round(((double)totalOverdue * 100 / totalTask), 2)

                };
                return result;


               
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {
                var totalOverdue = await _context.Tasks.Where(t => t.IsDeleted == false
                           && t.Project.IsDeleted == false && t.Status != "DONE" && t.DueDate <= DateOnly.FromDateTime(DateTime.Now) && t.AssignedTo == currentUser.EmployeeId
                           && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                    && t.Project.IsDeleted == false && t.AssignedTo == currentUser.EmployeeId
                    && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();

                var result = new TaskOverDueDTO()
                {
                    Overdue = totalOverdue,
                    OverduePercent = Math.Round(((double)totalOverdue * 100 / totalTask), 2)

                };
                return result;

            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }

          
        }

        public async Task<TaskOnTimeDTO> GetTaskOnTimeAsync()
        {

            var currentUser = await _userService.GetCurrentUserAsync();
            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                             || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {
                var totalOnTime = await _context.Tasks.Where(t => t.IsDeleted == false
                   && t.Project.IsDeleted == false && t.Status == "DONE" && t.DueDate <= t.CompletedDate
                   && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();


                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                    && t.Project.IsDeleted == false
                    && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();
                var result = new TaskOnTimeDTO()
                {
                    OnTime = totalOnTime,

                    OnTimePercent = Math.Round(((double)totalOnTime * 100 / totalTask), 2)

                };
                return result;
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {
                var totalOnTime = await _context.Tasks.Where(t => t.IsDeleted == false
                && t.Project.IsDeleted == false && t.Status == "DONE" && t.DueDate <= t.CompletedDate && t.Project.ManagementId == currentUser.EmployeeId
                && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();


                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                    && t.Project.IsDeleted == false && t.Project.ManagementId == currentUser.EmployeeId
                    && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();
                var result = new TaskOnTimeDTO()
                {
                    OnTime = totalOnTime,
                    OnTimePercent = Math.Round(((double)totalOnTime * 100 / totalTask), 2)
                };
                return result;



              


            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {
                var totalOnTime = await _context.Tasks.Where(t => t.IsDeleted == false
             && t.Project.IsDeleted == false && t.Status == "DONE" && t.DueDate <= t.CompletedDate && t.AssignedTo == currentUser.EmployeeId
             && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();


                var totalTask = await _context.Tasks.Where(t => t.IsDeleted == false
                    && t.Project.IsDeleted == false && t.AssignedTo == currentUser.EmployeeId
                    && (t.Project.Status == "TO_DO" || t.Project.Status == "IN_PROGRESS")).CountAsync();
                var result = new TaskOnTimeDTO()
                {
                    OnTime = totalOnTime,
                    OnTimePercent = Math.Round(((double)totalOnTime * 100 / totalTask), 2)
                };
                return result;


       
            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }


          
        }

        public async Task<List<ProjectTaskChartDTO>> GetProjectTaskChart()
        {

            var currentUser = await _userService.GetCurrentUserAsync();
            var assignBy = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == currentUser.EmployeeId);
           
            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                             || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {


                var projectList = await _context.Projects

                .Where(p => p.IsDeleted == false && (p.Status == "TO_DO" || p.Status == "IN_PROGRESS"))
                .Include(d => d.Tasks)
                .Where(d => d.IsDeleted == false)
                .ToListAsync();

                return projectList.Select(p => new ProjectTaskChartDTO
                {
                    NameProject = p.ProjectName,
                    TO_DO = p.Tasks.Count(t => t.Status == "TO_DO"),
                    IN_PROGRESS = p.Tasks.Count(t => t.Status == "IN_PROGRESS"),
                    BLOCKED = p.Tasks.Count(t => t.Status == "BLOCKED"),
                    DONE = p.Tasks.Count(t => t.Status == "DONE"),
                    ARCHIVED = p.Tasks.Count(t => t.Status == "ARCHIVED"),
                }).ToList();
            }

            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {

                var projectList = await _context.Projects

                .Where(p => p.IsDeleted == false && (p.Status == "TO_DO" || p.Status == "IN_PROGRESS") && p.ManagementId == currentUser.EmployeeId)
                .Include(d => d.Tasks)
                .Where(d => d.IsDeleted == false)
                .ToListAsync();

                return projectList.Select(p => new ProjectTaskChartDTO
                {
                    NameProject = p.ProjectName,
                    TO_DO = p.Tasks.Count(t => t.Status == "TO_DO"),
                    IN_PROGRESS = p.Tasks.Count(t => t.Status == "IN_PROGRESS"),
                    BLOCKED = p.Tasks.Count(t => t.Status == "BLOCKED"),
                    DONE = p.Tasks.Count(t => t.Status == "DONE"),
                    ARCHIVED = p.Tasks.Count(t => t.Status == "ARCHIVED"),
                }).ToList();

            }

            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {

                var projectList = await _context.Projects

                .Where(p => p.IsDeleted == false && (p.Status == "TO_DO" || p.Status == "IN_PROGRESS"))
                .Include(d => d.Tasks.Where(t => t.AssignedTo == currentUser.EmployeeId))
                .Where(d => d.IsDeleted == false)
                .ToListAsync();
                List <ProjectTaskChartDTO> projectTaskChartDTO  = projectList.Select(p => new ProjectTaskChartDTO
                {
                    NameProject = p.ProjectName,
                    TO_DO = p.Tasks.Count(t => t.Status == "TO_DO"),
                    IN_PROGRESS = p.Tasks.Count(t => t.Status == "IN_PROGRESS"),
                    BLOCKED = p.Tasks.Count(t => t.Status == "BLOCKED"),
                    DONE = p.Tasks.Count(t => t.Status == "DONE"),
                    ARCHIVED = p.Tasks.Count(t => t.Status == "ARCHIVED"),
                }).ToList();


                projectTaskChartDTO.RemoveAll(n => n.TO_DO == 0 && n.BLOCKED == 0 && n.ARCHIVED == 0 && n.IN_PROGRESS == 0 && n.DONE == 0);

                return projectTaskChartDTO;

            
            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }

        }


        public async Task<TaskChartDTO> GetTaskChart()
        {

            var currentUser = await _userService.GetCurrentUserAsync();
            var assignBy = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == currentUser.EmployeeId);

            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                             || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {


                var toDoCount = (from t in _context.Tasks
                                 join p in _context.Projects on t.ProjectId equals p.Id
                                 where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                       && t.Status == "TO_DO"
                                 select t)
                  .Count();
                var inProgressCount = (from t in _context.Tasks
                                       join p in _context.Projects on t.ProjectId equals p.Id
                                       where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                             && t.Status == "IN_PROGRESS"
                                       select t)
                                       .Count();
                var blockedCount = (from t in _context.Tasks
                                    join p in _context.Projects on t.ProjectId equals p.Id
                                    where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                             && t.Status == "BLOCKED"
                                    select t)
                                       .Count();
                var doneCount = (from t in _context.Tasks
                                    join p in _context.Projects on t.ProjectId equals p.Id
                                    where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                        && t.Status == "DONE"
                                    select t)
                                        .Count();
                var archivedCount = (from t in _context.Tasks
                                     join p in _context.Projects on t.ProjectId equals p.Id
                                    where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                        && t.Status == "ARCHIVED"
                                    select t)
                                        .Count();
                var result = new TaskChartDTO()
                {
                    TO_DO = toDoCount,
                    IN_PROGRESS = inProgressCount,
                    BLOCKED = blockedCount,
                    DONE = doneCount,
                    ARCHIVED = archivedCount
                };
                return result;


            }

            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {

                var toDoCount = (from t in _context.Tasks
                                 join p in _context.Projects on t.ProjectId equals p.Id
                                 where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                       && t.Status == "TO_DO" && p.ManagementId == currentUser.EmployeeId
                                 select t)
                  .Count();
                var inProgressCount = (from t in _context.Tasks
                                       join p in _context.Projects on t.ProjectId equals p.Id
                                       where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                             && t.Status == "IN_PROGRESS" && p.ManagementId == currentUser.EmployeeId
                                       select t)
                                       .Count();
                var blockedCount = (from t in _context.Tasks
                                    join p in _context.Projects on t.ProjectId equals p.Id
                                    where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                             && t.Status == "BLOCKED" && p.ManagementId == currentUser.EmployeeId
                                    select t)
                                       .Count();
                var doneCount = (from t in _context.Tasks
                                 join p in _context.Projects on t.ProjectId equals p.Id
                                 where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                     && t.Status == "DONE" && p.ManagementId == currentUser.EmployeeId
                                 select t)
                                        .Count();
                var archivedCount = (from t in _context.Tasks
                                     join p in _context.Projects on t.ProjectId equals p.Id
                                     where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                         && t.Status == "ARCHIVED" && p.ManagementId == currentUser.EmployeeId
                                     select t)
                                        .Count();
                var result = new TaskChartDTO()
                {
                    TO_DO = toDoCount,
                    IN_PROGRESS = inProgressCount,
                    BLOCKED = blockedCount,
                    DONE = doneCount,
                    ARCHIVED = archivedCount
                };
                return result;

            }

            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {


                var toDoCount = (from t in _context.Tasks
                                 join p in _context.Projects on t.ProjectId equals p.Id
                                 where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                       && t.Status == "TO_DO" && t.AssignedTo == currentUser.EmployeeId
                                 select t)
                  .Count();
                var inProgressCount = (from t in _context.Tasks
                                       join p in _context.Projects on t.ProjectId equals p.Id
                                       where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                             && t.Status == "IN_PROGRESS" && t.AssignedTo == currentUser.EmployeeId
                                       select t)
                                       .Count();
                var blockedCount = (from t in _context.Tasks
                                    join p in _context.Projects on t.ProjectId equals p.Id
                                    where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                             && t.Status == "BLOCKED" && t.AssignedTo == currentUser.EmployeeId
                                    select t)
                                       .Count();
                var doneCount = (from t in _context.Tasks
                                 join p in _context.Projects on t.ProjectId equals p.Id
                                 where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                     && t.Status == "DONE" && t.AssignedTo == currentUser.EmployeeId
                                 select t)
                                        .Count();
                var archivedCount = (from t in _context.Tasks
                                     join p in _context.Projects on t.ProjectId equals p.Id
                                     where (p.Status == "TO_DO" || p.Status == "IN_PROOGESS") && t.IsDeleted == false && p.IsDeleted == false
                                         && t.Status == "ARCHIVED" && t.AssignedTo == currentUser.EmployeeId
                                     select t)
                                        .Count();
                var result = new TaskChartDTO()
                {
                    TO_DO = toDoCount,
                    IN_PROGRESS = inProgressCount,
                    BLOCKED = blockedCount,
                    DONE = doneCount,
                    ARCHIVED = archivedCount
                };
                return result;





            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }

        }

        public async Task<List<TaskViewDTO>> GetTaskUpcomingDeadline()
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;
            var today = DateOnly.FromDateTime(DateTime.Now);
            var next5Days = today.AddDays(5);

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                             || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {
                return await _context.Tasks
                    .Where(t => t.DueDate > today && t.DueDate <= next5Days && t.IsDeleted == false && (t.Status == "TO_DO" || t.Status == "IN_PROGRESS")).
                    Select(p => _taskMapper.ToTaskViewDTO(p)).ToListAsync();
               
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {
                return await _context.Tasks
                   .Where(t => t.DueDate > today && t.Project.ManagementId == currentUser.EmployeeId && t.DueDate <= next5Days && 
                   t.IsDeleted == false && (t.Status == "TO_DO" || t.Status == "IN_PROGRESS")).
                   Select(p => _taskMapper.ToTaskViewDTO(p)).ToListAsync();
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {
                return await _context.Tasks
            .Where(t => t.DueDate > today && t.AssignedTo == currentUser.EmployeeId && t.DueDate <= next5Days &&
            t.IsDeleted == false && (t.Status == "TO_DO" || t.Status == "IN_PROGRESS")).
            Select(p => _taskMapper.ToTaskViewDTO(p)).ToListAsync();


            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }

          
        }


        public async Task<List<TaskViewDTO>> GetTaskOverdue()
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;
            var today = DateOnly.FromDateTime(DateTime.Now);
            var next5Days = today.AddDays(5);

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                             || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {
                return await _context.Tasks
                       .Include(d => d.AssignedByNavigation)
                  .Include(d => d.AssignedToNavigation)
                    .Where(t => t.DueDate < today && t.IsDeleted == false && (t.Status == "TO_DO" || t.Status == "IN_PROGRESS")).
                    Select(p => _taskMapper.ToTaskViewDTO(p)).ToListAsync();

            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {
                return await _context.Tasks
                    .Include(d => d.AssignedByNavigation)
                  .Include(d => d.AssignedToNavigation)
                   .Where(t => t.DueDate < today && t.Project.ManagementId == currentUser.EmployeeId && 
                   t.IsDeleted == false && (t.Status == "TO_DO" || t.Status == "IN_PROGRESS")).
                   Select(p => _taskMapper.ToTaskViewDTO(p)).ToListAsync();
            }
            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {
                return await _context.Tasks
                          .Include(d => d.AssignedByNavigation)
                  .Include(d => d.AssignedToNavigation)
            .Where(t => t.DueDate < today && t.AssignedTo == currentUser.EmployeeId && 
            t.IsDeleted == false && (t.Status == "TO_DO" || t.Status == "IN_PROGRESS")).
            Select(p => _taskMapper.ToTaskViewDTO(p)).ToListAsync();


            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }


        }

        public async Task<List<TaskTimeLineDTO>> GetTaskTimeLine()
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var assignBy = await _context.Employees
                .FirstOrDefaultAsync(e => e.Id == currentUser.EmployeeId);

            var currentUserRole = currentUser.UserRoles.FirstOrDefault()?.Role.RoleName;

            if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.ADMIN
                                             || ur.Role.RoleName == UserRoleValue.DIRECTOR))
            {


                var query = from t in _context.Tasks
                            join e in _context.Employees on t.AssignedTo equals e.Id
                            join p in _context.Projects on t.ProjectId equals p.Id
                            where t.IsDeleted == false
                            select new TaskTimeLineDTO
                            {
                                Title = t.Title,
                                AssignedTo = e.FullName,
                                StartDate = t.StartDate,
                                DueDate = t.DueDate,
                                Status = t.Status ?? "",
                                Priority = t.Priority ?? ""
                            };

                return await query.ToListAsync();
            }

            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.MANAGER))
            {

                var query = from t in _context.Tasks
                            join e in _context.Employees on t.AssignedTo equals e.Id
                            join p in _context.Projects on t.ProjectId equals p.Id
                            where t.IsDeleted == false && p.ManagementId == currentUser.EmployeeId
                            select new TaskTimeLineDTO
                            {
                                Title = t.Title,
                                AssignedTo = e.FullName,
                                StartDate = t.StartDate,
                                DueDate = t.DueDate,
                                Status = t.Status ?? "",
                                Priority = t.Priority ?? ""
                            };
                return await query.ToListAsync();

            }

            else if (currentUser.UserRoles.Any(ur => ur.Role.RoleName == UserRoleValue.STAFF))
            {

                var query = from t in _context.Tasks
                            join e in _context.Employees on t.AssignedTo equals e.Id
                            join p in _context.Projects on t.ProjectId equals p.Id
                            where t.IsDeleted == false && t.AssignedTo == currentUser.EmployeeId
                            select new TaskTimeLineDTO
                            {
                                Title = t.Title,
                                AssignedTo = e.FullName,
                                StartDate = t.StartDate,
                                DueDate = t.DueDate,
                                Status = t.Status ?? "",
                                Priority = t.Priority ?? ""
                            };
                return await query.ToListAsync();

            }
            else
            {
                throw new IllegalArgumentException("User role not supported.");
            }


        }
    }
}
