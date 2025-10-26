using log4net;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using WorkManagement.Attributes;
using WorkManagement.DTOs;
using WorkManagement.Pagination;
using WorkManagement.Services;

namespace WorkManagement.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/project")]
    public class ProjectControllerAPI : ControllerBase
    {
        private readonly ILog _logger = LogManager.GetLogger(typeof(ProjectControllerAPI));
        private readonly IProjectService _projectService;
        private readonly IDocumentService _documentService;

        public ProjectControllerAPI(IProjectService projectService, IDocumentService documentService)
        {
            _projectService = projectService;
            _documentService = documentService;
        }

        [HttpPost]
        [Route("search")]
        //[Authorization("RoleBasedPolicy", "USER,ADMIN")]
        public async Task<IActionResult> Search([FromBody] SearchParameter searchParameter)
        {
            var projectPage = await _projectService.SearchAsync(searchParameter);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(projectPage.GetPagination()));
            return Ok(projectPage);
        }

        [HttpPost]
        [Route("getSearch")]
        public async Task<IActionResult> GetSearch([FromBody] ProjectSearchParameter searchParameter)
        {
            var projectPage = await _projectService.GetSearchAsync(searchParameter);
            Response.Headers.Add("X-Pagination", JsonSerializer.Serialize(projectPage.GetPagination()));
            return Ok(projectPage);
        }

        [HttpGet]
        [Route("{projectId}")]
        //[Authorization("RoleBasedPolicy", "USER,ADMIN")]
        public async Task<IActionResult> Get([FromRoute] int projectId)
        {
            var project = await _projectService.GetAsync(projectId);
            return Ok(project);
        }

        [HttpPost]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> Create([FromBody] ProjectCreateDTO projectDTO)
        {
            var result = await _projectService.AddAsync(projectDTO);
            return Ok(result);
        }

        [HttpPut]
        [Route("{projectId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> Edit(
            [FromRoute] int projectId,
            [FromBody] ProjectEditDTO projectEditDTO)
        {
            await _projectService.UpdateAsync(projectId, projectEditDTO);
            return Ok();
        }

        [HttpDelete]
        [Route("{projectId}")]
        [Authorization("RoleBasedPolicy", "ADMIN,DIRECTOR")]
        public async Task<IActionResult> Delete([FromRoute] int projectId)
        {
            _logger.Info($"Canceling project '{projectId}'");
            await _projectService.DeleteAsync(projectId);
            _logger.Info($"Canceled project '{projectId}'");
            return Ok();
        }

        [HttpPost]
        [Route("document/{projectId}")]
        [Authorization("RoleBasedPolicy", "USER,ADMIN")]
        public async Task<IActionResult> UploadDocument([FromForm] DocumentUploadDTO[] documents,
                                                        [FromRoute] int projectId)
        {
            if (documents == null || documents.Length == 0)
            {
                return BadRequest("No documents uploaded.");
            }
            var result = await _documentService.UploadAsync(projectId, documents);
            return Ok(result);
        }

        [HttpGet]
        [Route("{projectId}/document")]
        [Authorization("RoleBasedPolicy", "USER,ADMIN")]
        public async Task<IActionResult> FindAll([FromRoute] int projectId)
        {
            var result = await _documentService.FindAllAsync(projectId);
            return Ok(result);
        }

        [HttpGet]
        [Route("{projectId}/document/{documentId}")]
        [AllowAnonymous]
        public async Task<IActionResult> Download([FromRoute] int projectId,
                                                  [FromRoute] int documentId)
        {
            var result = await _documentService.DownloadAsync(projectId, documentId);
            var document = await _documentService.GetAsync(projectId, documentId);
            return File(result, "application/*", document.Filename);
        }
    }
}
