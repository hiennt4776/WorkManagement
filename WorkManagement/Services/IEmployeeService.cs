using log4net;
using Microsoft.EntityFrameworkCore;
using WorkManagement.Constants;
using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Mapper;
using WorkManagement.Mappers;
using WorkManagement.Models;
using WorkManagement.Pagination;

namespace WorkManagement.Services
{
    public interface IEmployeeService
    {
        Task<PagedList<EmployeeDTO>> SearchEmployeeAsync(SearchParameter searchParams);
        Task<PagedList<EmployeeDTO>> SearchAsync(SearchParameter searchParams);
        Task<PagedList<EmployeeViewDTO>> GetSearchAsync(EmployeeSearchParameter employeeSearchParameter);

        Task<EmployeeViewDTO> GetEmployeeByIdAsync(int employeeId);
        Task<EmployeeViewDTO> GetEmployeeByUserIdAsync(int userId);

        Task<List<EmployeeDTO>> GetAllEmployeeAsync();
        Task<List<EmployeeDTO>> GetAllEmployeeByRoleAsync(string role);

        Task<int> AddAsync(EmployeeCreateDTO employeeDTO);
        Task<int> EditAsync(int employeeId, EmployeeUpdateDTO employeeDTO);
        Task<int> DeleteAsync(int employeeId);

        Task<int> EmployeeUpdateByUserIdAsync(int employeeId, EmployeeUpdateByUserIdDTO dto);
    }

    public class EmployeeService : IEmployeeService
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(EmployeeService));
        private readonly WorkManagementContext _context;
        private readonly IEmployeeMapper _employeeMapper;
        private readonly IUserService _userService;

        public EmployeeService(WorkManagementContext context,
            IEmployeeMapper employeeMapper,
            IUserService userService)
        {
            _context = context;
            _employeeMapper = employeeMapper;
            _userService = userService;
        }

        public async Task<PagedList<EmployeeDTO>> SearchAsync(SearchParameter searchParams)
        {
            var employeePage = await PagedList<EmployeeDTO>.ToPagedListAsync(
                _context.Employees.Include(p => p.Department)
                    .Select(n => _employeeMapper.From(n)),
                searchParams.PageNumber, searchParams.PageSize);

            _logger.Info($"Page '{employeePage.CurrentPage}' with '{employeePage.PageSize}' Employee has been returned.");
            return employeePage;
        }

        public async Task<PagedList<EmployeeDTO>> SearchEmployeeAsync(SearchParameter searchParams)
        {
            var employeePage = await PagedList<EmployeeDTO>.ToPagedListAsync(
                _context.Employees.Include(p => p.Department).Select(n => _employeeMapper.From(n)),
                searchParams.PageNumber, searchParams.PageSize);

            _logger.Info($"Page '{employeePage.CurrentPage}' with size '{employeePage.PageSize}' has been returned.");
            return employeePage;
        }

        public async Task<PagedList<EmployeeViewDTO>> GetSearchAsync(EmployeeSearchParameter employeeSearchParameter)
        {
            IQueryable<Employee> query = _context.Employees
                .Include(p => p.Department)
                .Where(p => p.IsDeleted != true);

            if (!string.IsNullOrWhiteSpace(employeeSearchParameter.FullName))
                query = query.Where(p => EF.Functions.Like(p.FullName, $"%{employeeSearchParameter.FullName}%"));

            if (!string.IsNullOrWhiteSpace(employeeSearchParameter.Email))
                query = query.Where(p => EF.Functions.Like(p.Email, $"%{employeeSearchParameter.Email}%"));

            if (!string.IsNullOrWhiteSpace(employeeSearchParameter.Address))
                query = query.Where(p => EF.Functions.Like(p.Address, $"%{employeeSearchParameter.Address}%"));

            if (!string.IsNullOrWhiteSpace(employeeSearchParameter.PhoneNumber))
                query = query.Where(p => EF.Functions.Like(p.PhoneNumber, $"%{employeeSearchParameter.PhoneNumber}%"));

            if (!string.IsNullOrWhiteSpace(employeeSearchParameter.JobStatus))
                query = query.Where(p => p.JobStatus == employeeSearchParameter.JobStatus);

            if (employeeSearchParameter.From.HasValue)
            {
                var fromDate = DateOnly.FromDateTime(employeeSearchParameter.From.Value);
                query = query.Where(p => p.DateOfBirth.HasValue && p.DateOfBirth.Value >= fromDate);
            }

            if (employeeSearchParameter.To.HasValue)
            {
                var toDate = DateOnly.FromDateTime(employeeSearchParameter.To.Value);
                query = query.Where(p => p.DateOfBirth.HasValue && p.DateOfBirth.Value <= toDate);
            }

            var employeePage = await PagedList<EmployeeViewDTO>.ToPagedListAsync(
                query.Select(p => _employeeMapper.ToEmployeeViewDTO(p)),
                employeeSearchParameter.PageNumber,
                employeeSearchParameter.PageSize
            );

            _logger.Info($"Page '{employeePage.CurrentPage}' with '{employeePage.PageSize}' projects returned.");
            return employeePage;
        }

        public async Task<EmployeeViewDTO> GetEmployeeByIdAsync(int employeeId)
        {
            var employee = await _context.Employees
                .Include(d => d.Department)
                .SingleOrDefaultAsync(d => d.Id == employeeId);

            if (employee == null)
                throw new IllegalArgumentException("Project is not exist.");

            return _employeeMapper.ToEmployeeViewDTO(employee);
        }

        public async Task<List<EmployeeDTO>> GetAllEmployeeAsync()
        {
            return await _context.Employees
                .Select(n => _employeeMapper.From(n))
                .ToListAsync();
        }

        public async Task<List<EmployeeDTO>> GetAllEmployeeByRoleAsync(string role)
        {
            return await _context.Employees
                .Where(e => e.Users
                    .SelectMany(u => u.UserRoles)
                    .Any(ur => ur.Role.RoleName == role))
                .Select(n => _employeeMapper.From(n))
                .ToListAsync();
        }

        public async Task<EmployeeViewDTO> GetEmployeeByUserIdAsync(int userId)
        {
            var userWithEmployee = await _context.Users
                .Include(u => u.Employee)
                .FirstOrDefaultAsync(u => u.Id == userId);

            var employee =  userWithEmployee?.Employee;

            if (employee == null)
                throw new IllegalArgumentException("User is not exist.");

            return _employeeMapper.ToEmployeeViewDTO(employee);
        }

        public async Task<int> AddAsync(EmployeeCreateDTO employeeCreateDTO)
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var department = await _context.Departments.FindAsync(employeeCreateDTO.DepartmentId);
            var userByUsername = await _userService.FindUserByUsernameAsync(employeeCreateDTO.Username);

            if (userByUsername != null)
                throw new IllegalArgumentException("User is exist");

            var employee = new Employee
            {
                FullName = employeeCreateDTO.FullName,
                Gender = employeeCreateDTO.Gender,
                Email = employeeCreateDTO.Email,
                Address = employeeCreateDTO.Address,
                PhoneNumber = employeeCreateDTO.PhoneNumber,
                JobStatus = employeeCreateDTO.JobStatus,
                DateOfBirth = employeeCreateDTO.DateOfBirth,
                Salary = employeeCreateDTO.Salary,
                Department = department,
                CreatedBy = currentUser.Id,
                CreatedDate = DateTime.Now,
                IsDeleted = false
            };

            var user = new User
            {
                Username = employeeCreateDTO.Username,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(employeeCreateDTO.Password),
                IsLocked = false,
                CreatedBy = currentUser.Id,
                CreatedDate = DateTime.Now,
                IsDeleted = false,
                Employee = employee,
            };

            var role = await _context.Roles.FirstOrDefaultAsync(r => r.Id == employeeCreateDTO.RoleId);
            if (role == null)
                throw new IllegalArgumentException("Role is not exist");

            var userRole = new UserRole { User = user, Role = role };

            await _context.Employees.AddAsync(employee);
            await _context.Users.AddAsync(user);
            await _context.UserRoles.AddAsync(userRole);

            await _context.SaveChangesAsync();
            _logger.Info($"Employee with Id '{employee.Id}' has been added.");

            return employee.Id;
        }

        public async Task<int> EditAsync(int employeeId, EmployeeUpdateDTO employeeUpdateDTO)
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var currentEmployee = await _context.Employees.SingleOrDefaultAsync(n => n.Id == employeeId);

            var department = await _context.Departments.FindAsync(employeeUpdateDTO.DepartmentId);

            if (currentEmployee == null)
                throw new IllegalArgumentException($"Employee does not exist.");

            currentEmployee.Department = department;
            currentEmployee.FullName = employeeUpdateDTO.FullName;
            currentEmployee.Gender = employeeUpdateDTO.Gender;
            currentEmployee.Email = employeeUpdateDTO.Email;
            currentEmployee.Address = employeeUpdateDTO.Address;
            currentEmployee.PhoneNumber = employeeUpdateDTO.PhoneNumber;
            currentEmployee.JobStatus = employeeUpdateDTO.JobStatus;
            currentEmployee.DateOfBirth = employeeUpdateDTO.DateOfBirth;
            currentEmployee.Salary = employeeUpdateDTO.Salary;
            currentEmployee.UpdatedBy = currentUser.Id;
            currentEmployee.UpdatedDate = DateTime.Now;

            _context.Update(currentEmployee);
            await _context.SaveChangesAsync();

            _logger.Info($"Employee with Id '{currentEmployee.Id}' has been updated.");
            return employeeId;
        }

        public async Task<int> EmployeeUpdateByUserIdAsync(int employeeId, EmployeeUpdateByUserIdDTO dto)
        {
            var currentUser = await _userService.GetCurrentUserAsync();

            var currentEmployee = await _context.Employees.SingleOrDefaultAsync(n => n.Id == employeeId);
       
            currentEmployee.Email = dto.Email;
            currentEmployee.Address = dto.Address;
            currentEmployee.PhoneNumber = dto.PhoneNumber;

            _context.Update(currentEmployee);
            await _context.SaveChangesAsync();

            _logger.Info($"Employee with Id '{currentEmployee.Id}' has been updated.");
            return employeeId;
        }

        public async Task<int> DeleteAsync(int employeeId)
        {
            var currentUser = await _userService.GetCurrentUserAsync();
            var employee = await _context.Employees.FindAsync(employeeId);

            if (employee == null)
                throw new IllegalArgumentException("Employee not exist");

            int countManager = await _context.Projects.CountAsync(e => e.ManagementId == employeeId && e.IsDeleted == false);
            if (countManager > 0)
                throw new IllegalArgumentException("Employee is being used");

            int countProjectStaffs = await _context.ProjectStaffs.CountAsync(e => e.EmployeeId == employeeId && e.IsDeleted == false);
            if (countProjectStaffs > 0)
                throw new IllegalArgumentException("Employee is being used");

            int countAssignedToUsed = await _context.Tasks.CountAsync(e => e.AssignedTo == employeeId && e.IsDeleted == false);
            if (countAssignedToUsed > 0)
                throw new IllegalArgumentException("Employee is being used");

            int countAssignedByUsed = await _context.Tasks.CountAsync(e => e.AssignedBy == employeeId && e.IsDeleted == false);
            if (countAssignedByUsed > 0)
                throw new IllegalArgumentException("Employee is being used");

            var users = await _context.Users.Where(u => u.EmployeeId == employeeId).ToListAsync();
            foreach (var user in users)
            {
                user.IsDeleted = true;
                user.UpdatedDate = DateTime.Now;
                user.UpdatedBy = currentUser.Id;
            }

            employee.UpdatedBy = currentUser.Id;
            employee.UpdatedDate = DateTime.Now;
            employee.IsDeleted = true;

            await _context.SaveChangesAsync();
            return employeeId;
        }
    }
}
