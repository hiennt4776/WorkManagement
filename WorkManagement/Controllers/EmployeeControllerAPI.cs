using log4net;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using WorkManagement.Attributes;
using WorkManagement.DTOs;
using WorkManagement.Pagination;
using WorkManagement.Services;

namespace WorkManagement.Controllers
{
    [Route("api/employee")]
    [ApiController]
    public class EmployeeControllerAPI : ControllerBase
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(EmployeeControllerAPI));
        private readonly IEmployeeService _employeeService;

        public EmployeeControllerAPI(IEmployeeService employeeService)
        {
            _employeeService = employeeService;
        }

        [HttpPost]
        [Route("search")]
        public async Task<IActionResult> Search([FromBody] SearchParameter searchParameter)
        {
            var employeePage = await _employeeService.SearchAsync(searchParameter);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(employeePage.GetPagination()));
            return Ok(employeePage);
        }

        [HttpGet]
        [Route("getAllEmployeeByRole/{role}")]
        public async Task<IActionResult> GetAllEmployeeByRole([FromRoute] string role)
        {
            var employees = await _employeeService.GetAllEmployeeByRoleAsync(role);
            return Ok(employees);
        }

        [HttpGet]
        [Route("getAllEmployee")]
        public async Task<IActionResult> GetAllEmployee()
        {
            var employees = await _employeeService.GetAllEmployeeAsync();
            return Ok(employees);
        }

        [HttpPost]
        [Route("getSearch")]
        public async Task<IActionResult> GetSearch([FromBody] EmployeeSearchParameter employeeSearchParameter)
        {
            var employeePage = await _employeeService.GetSearchAsync(employeeSearchParameter);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(employeePage.GetPagination()));
            return Ok(employeePage);
        }

        [HttpGet]
        [Route("getEmployeeById/{employeeId}")]
        public async Task<IActionResult> GetEmployeeById([FromRoute] int employeeId)
        {
            var employee = await _employeeService.GetEmployeeByIdAsync(employeeId);
            return Ok(employee);
        }

        [HttpGet]
        [Route("getEmployeeByUserId/{employeeUserId}")]
        public async Task<IActionResult> GetEmployeeByUserId([FromRoute] int employeeUserId)
        {
            var employee = await _employeeService.GetEmployeeByUserIdAsync(employeeUserId);
            return Ok(employee);
        }

        [HttpPost]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> Create([FromBody] EmployeeCreateDTO employeeDTO)
        {
            var id = await _employeeService.AddAsync(employeeDTO);
            return Ok(id);
        }

        [HttpPut]
        [Route("{employeeId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> Edit(
            [FromRoute] int employeeId,
            [FromBody] EmployeeUpdateDTO editEditDTO)
        {
            await _employeeService.EditAsync(employeeId, editEditDTO);
            return Ok();
        }

        [HttpPut]
        [Route("editEmployeeByUserId/{employeeId}")]
        public async Task<IActionResult> EditByUserId(
           [FromRoute] int employeeId,
           [FromBody] EmployeeUpdateByUserIdDTO employeeUpdateByUserIdDTO)
        {
            await _employeeService.EmployeeUpdateByUserIdAsync(employeeId, employeeUpdateByUserIdDTO);
            return Ok();
        }

        [HttpDelete]
        [Route("{employeeId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> Delete([FromRoute] int employeeId)
        {
            _logger.Info($"Canceling project '{employeeId}'");
            await _employeeService.DeleteAsync(employeeId);
            _logger.Info($"Canceled project '{employeeId}'");
            return Ok();
        }
    }
}
