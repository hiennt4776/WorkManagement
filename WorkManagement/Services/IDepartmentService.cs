using log4net;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using WorkManagement.Constants;
using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Mappers;
using WorkManagement.Models;
using WorkManagement.Pagination;

namespace WorkManagement.Services
{
   
    public interface IDepartmentService
    {
        Task<int> CreateAsync(DepartmentDTO department);
        Task<int> UpdateAsync(int departmentId, DepartmentDTO department);
        Task<int> DeleteAsync(int departmentId);
        Task<PagedList<DepartmentDTO>> GetListPageAsync(SearchParameter searchParams);
        Task<List<DepartmentDTO>> GetAllDepartmentsAsync();
    }
    public class DepartmentService : IDepartmentService
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(DepartmentService));
        private readonly WorkManagementContext _context;
        private readonly IDepartmentMapper _mapper;
        private readonly IUserService _userService;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public DepartmentService(
            WorkManagementContext context,
            IDepartmentMapper departmentMapper,
            IUserService userService,
            IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _mapper = departmentMapper;
            _userService = userService;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<PagedList<DepartmentDTO>> GetListPageAsync(SearchParameter searchParams)
        {
            var query = _context.Departments
                .Where(d => d.IsDeleted == false)
                .Select(l => _mapper.From(l));

            var DepartmentPage = await PagedList<DepartmentDTO>.ToPagedListAsync(
                query, searchParams.PageNumber, searchParams.PageSize);

            _logger.Info($"Page '{DepartmentPage.CurrentPage}' with '{DepartmentPage.PageSize}' Department has been returned.");
            return DepartmentPage;
        }

        public async Task<List<DepartmentDTO>> GetAllDepartmentsAsync()
        {
            return await _context.Departments
                .Where(d => d.IsDeleted == false)
                .Select(n => _mapper.From(n))
                .ToListAsync();
        }

        public async Task<int> CreateAsync(DepartmentDTO DepartmentDTO)
        {
            var Department = _mapper.From(DepartmentDTO);
            Department.CreatedDate = DateTime.Now;

            var currentUser = await _userService.GetCurrentUserAsync();
            Department.CreatedBy = currentUser.Id;
            Department.IsDeleted = false;

            var addedDepartment = await _context.Departments.AddAsync(Department);
            await _context.SaveChangesAsync();

            _logger.Info($"Department with Id '{Department.Id}' has been added.");
            return addedDepartment.Entity.Id;
        }

        public async Task<int> UpdateAsync(int DepartmentId, DepartmentDTO departmentDTO)
        {
            var currentDepartment = await _context.Departments.FindAsync(departmentDTO.Id);

            if (currentDepartment == null)
            {
                throw new IllegalArgumentException($"Department with id {DepartmentId} does not exist.");
            }

            var currentUser = await _userService.GetCurrentUserAsync();
            var updatedValues = new
            {
                DepartmentName = departmentDTO.DepartmentName,
                UpdatedDate = DateTime.Now,
                UpdatedBy = currentUser.Id
            };

            _context.Entry(currentDepartment).CurrentValues.SetValues(updatedValues);
            await _context.SaveChangesAsync();

            _logger.Info($"Department with Id '{currentDepartment.Id}' has been updated.");
            return DepartmentId;
        }

        public async Task<int> DeleteAsync(int DepartmentId)
        {
            var currentDepartment = await _context.Departments.FindAsync(DepartmentId);
            if (currentDepartment == null)
            {
                throw new IllegalArgumentException("Department not exist");
            }

            int countDepartmentUsed = await _context.Employees
                .CountAsync(e => e.DepartmentId == DepartmentId && e.IsDeleted == false);

            if (countDepartmentUsed > 0)
            {
                throw new IllegalArgumentException("Department is being used");
            }

            currentDepartment.UpdatedDate = DateTime.Now;
            currentDepartment.UpdatedBy = _userService.GetCurrentUserAsync().Id;
            currentDepartment.IsDeleted = true;

            await _context.SaveChangesAsync();
            return DepartmentId;
        }
    }


}