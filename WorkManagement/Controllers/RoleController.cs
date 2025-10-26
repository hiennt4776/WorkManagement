using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using WorkManagement.Models;

namespace WorkManagement.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RoleController : ControllerBase
    {
        private readonly WorkManagementContext _context;

        public RoleController(WorkManagementContext context)
        {
            _context = context;
        }

        [HttpGet("GetRoles")]
        public async Task<ActionResult<IEnumerable<Role>>> GetRole()
        {
            var roles = await _context.Roles.ToListAsync();
            return Ok(roles);
        }
    }
}
