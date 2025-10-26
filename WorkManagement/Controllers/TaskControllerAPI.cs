using log4net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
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
    [Route("api/task")]
    public class TaskControllerAPI : ControllerBase
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(TaskControllerAPI));
        private readonly ITaskService _taskService;

        public TaskControllerAPI(ITaskService taskService)
        {
            _taskService = taskService;
        }

        [HttpPost]
        [Route("search")]
        //[Authorization("RoleBasedPolicy", "USER,ADMIN")]
        public async Task<IActionResult> Search([FromBody] SearchParameter searchParameter)
        {
            var taskPage = await _taskService.SearchAsync(searchParameter);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(taskPage.GetPagination()));
            return Ok(taskPage);
        }

        [HttpPost]
        [Route("getSearch")]
        public async Task<IActionResult> GetSearch([FromBody] TaskSearchParameter searchParameter)
        {
            var taskPage = await _taskService.GetSearchAsync(searchParameter);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(taskPage.GetPagination()));
            return Ok(taskPage);
        }

        [HttpGet]
        [Route("getAllStaffByProjectId/{projectId}")]
        public async Task<IActionResult> GetAllStaffByProjectId([FromRoute] int projectId)
        {
            var employees = await _taskService.GetAllStaffByProjectIdAsync(projectId);
            return Ok(employees);
        }

        [HttpPost]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR,MANAGER")]
        public async Task<IActionResult> Create([FromBody] TaskCreateDTO projectDTO)
        {
            var taskId = await _taskService.AddAsync(projectDTO);
            return Ok(taskId);
        }

        [HttpGet]
        [Route("getTaskByTaskId/{taskId}")]
        //[Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR,MANAGER")]
        public async Task<IActionResult> Get([FromRoute] int taskId)
        {
            var task = await _taskService.GetAsync(taskId);
            return Ok(task);
        }

        [HttpPut]
        [Route("{taskId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR,MANAGER")]
        public async Task<IActionResult> Update([FromRoute] int taskId, [FromBody] TaskEditDTO taskEditDTO)
        {
            await _taskService.UpdateAsync(taskId, taskEditDTO);
            return Ok();
        }

        [HttpGet]
        [Route("getAllProjectByUser")]
        public async Task<IActionResult> GetAllProjectByUser()
        {
            var projects = await _taskService.GetAllProjectByUserAsync();
            return Ok(projects);
        }

        [HttpPut]
        [Route("reportTask/{taskId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,STAFF")]
        public async Task<IActionResult> Report([FromRoute] int taskId, [FromBody] TaskReportDTO taskReportDTO)
        {
            await _taskService.ReportAsync(taskId, taskReportDTO);
            return Ok();
        }

        [HttpPut]
        [Route("checkTask/{taskId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR,MANAGER")]
        public async Task<IActionResult> Check([FromRoute] int taskId, [FromBody] TaskCheckDTO taskCheckDTO)
        {
            await _taskService.CheckAsync(taskId, taskCheckDTO);
            return Ok();
        }

        [HttpDelete]
        [Route("{taskId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR,MANAGER")]
        public async Task<IActionResult> Delete([FromRoute] int taskId)
        {
            _logger.Info($"Canceling project '{taskId}'");
            await _taskService.DeleteAsync(taskId);
            _logger.Info($"Canceled project '{taskId}'");
            return Ok();
        }
        //////

        [HttpGet]
        [Route("getTaskTotalAsync")]
        public async Task<IActionResult> GetTaskTotalAsync()
        {
            var getTaskTotalAsync = await _taskService.GetTaskTotalAsync();
            return Ok(getTaskTotalAsync);
        }

        [HttpGet]
        [Route("getTaskDoneAsync")]
        public async Task<IActionResult> GetTaskDoneAsync()
        {
            var getTaskDoneAsync = await _taskService.GetTaskDoneAsync();
            return Ok(getTaskDoneAsync);
        }
        [HttpGet]
        [Route("getTaskOverDueAsync")]
        public async Task<IActionResult> GetTaskOverDueAsync()
        {
            var getTaskOverDueAsync = await _taskService.GetTaskOverDueAsync();
            return Ok(getTaskOverDueAsync);
        }

        [HttpGet]
        [Route("getTaskOnTimeAsync")]
        public async Task<IActionResult> GetTaskOnTimeAsync()
        {
            var getTaskOnTimeAsync = await _taskService.GetTaskOnTimeAsync();
            return Ok(getTaskOnTimeAsync);
        }

        [HttpGet]
        [Route("getProjectTaskChart")]
        public async Task<IActionResult> GetProjectTaskChart()
        {
            var getProjectTaskChart = await _taskService.GetProjectTaskChart();
            return Ok(getProjectTaskChart);
        }


        [HttpGet]
        [Route("getTaskChart")]
        public async Task<IActionResult> GetTaskChart()
        {
            var getTaskChart = await _taskService.GetTaskChart();
            return Ok(getTaskChart);
        }

        [HttpGet]
        [Route("getTaskUpcomingDeadline")]
        public async Task<IActionResult> GetTaskUpcomingDeadlines()
        {
            var getTaskUpcomingDeadline = await _taskService.GetTaskUpcomingDeadline();
            return Ok(getTaskUpcomingDeadline);
        }

        [HttpGet]
        [Route("getTaskOverdue")]
        public async Task<IActionResult> GetTaskOverdue()
        {
            var getTaskChart = await _taskService.GetTaskOverdue();
            return Ok(getTaskChart);
        }

        [HttpGet]
        [Route("getTaskTimeLine")]
        public async Task<IActionResult> GetTaskTimeLine()
        {
            var getTaskChart = await _taskService.GetTaskTimeLine();
            return Ok(getTaskChart);
        }
    }
}
