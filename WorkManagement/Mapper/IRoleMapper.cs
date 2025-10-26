using Riok.Mapperly.Abstractions;
using WorkManagement.DTOs;
using WorkManagement.Mappers;
using WorkManagement.Models;

namespace WorkManagement.Mapper
{
    public interface IRoleMapper
    {
        public RoleDTO From(Role role);
        public Role From(RoleDTO role);
    }
    [Mapper]
    public partial class RoleMapper : IRoleMapper
    {
        public partial RoleDTO From(Role role);

        public partial Role From(RoleDTO role);

    }
}
