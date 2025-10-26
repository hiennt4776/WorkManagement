using log4net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Data;
using System.Text.Json;
using WorkManagement.Attributes;
using WorkManagement.DTOs;
using WorkManagement.Models;
using WorkManagement.Pagination;
using WorkManagement.Services;

namespace WorkManagement.Controllers
{

    [Authorize]
    [ApiController]
    [Route("api/department")]
    public class DepartmentControllerAPI : ControllerBase
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(DepartmentControllerAPI));
        private readonly IDepartmentService _departmentService;

        public DepartmentControllerAPI(IDepartmentService departmentService)
        {
            _departmentService = departmentService;
        }

        [HttpPost]
        [Route("search")]
        public async Task<ActionResult> Index(int? page, int? size)
        {
            var searchParam = new SearchParameter()
            {
                PageNumber = page ?? 1,
                PageSize = size ?? 20
            };

            var departmentPage = await _departmentService.GetListPageAsync(searchParam);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(departmentPage.GetPagination()));
            return Ok(departmentPage);
        }

        [HttpGet]
        [Route("getAllDepartments")]
        public async Task<ActionResult> GetAllDepartments()
        {
            var departmentList = await _departmentService.GetAllDepartmentsAsync();
            return Ok(departmentList);
        }

        [HttpPost]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<ActionResult> Create([FromBody] DepartmentDTO departmentDTO)
        {
            var departmentId = await _departmentService.CreateAsync(departmentDTO);
            _logger.Info($"Added department '{departmentId}'");

            return Ok(new
            {
                DepartmentId = departmentId
            });
        }

        [HttpDelete]
        [Route("{departmentId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<ActionResult> Delete([FromRoute] int departmentId)
        {
            _logger.Info($"Canceling department '{departmentId}'");
            await _departmentService.DeleteAsync(departmentId);
            _logger.Info($"Canceled department '{departmentId}'");
            return Ok();
        }

        [HttpPut]
        [Route("{departmentId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<ActionResult> Update([FromRoute] int departmentId, [FromBody] DepartmentDTO departmentDTO)
        {
            _logger.Info($"Updating department '{departmentId}'");
            await _departmentService.UpdateAsync(departmentId, departmentDTO);
            _logger.Info($"Updated department '{departmentId}'");
            return Ok();
        }
    }

}
