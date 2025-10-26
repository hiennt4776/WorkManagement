using WorkManagement.DTOs;
using WorkManagement.Models;
using Riok.Mapperly.Abstractions;

namespace WorkManagement.Mappers
{

    public interface IDepartmentMapper
    {
        public DepartmentDTO From(Department Department);
        public Department From(DepartmentDTO Department);
    }
    [Mapper]
    public partial class DepartmentMapper : IDepartmentMapper
    {


        public partial DepartmentDTO From(Department Department);

        public partial Department From(DepartmentDTO Department);
    }
}


