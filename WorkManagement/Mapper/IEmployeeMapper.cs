using Riok.Mapperly.Abstractions;
using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Mappers;
using WorkManagement.Models;


namespace WorkManagement.Mapper
{
    public interface IEmployeeMapper
    {
        public EmployeeDTO From(Employee employee); 
        public Employee From(EmployeeDTO employee);

        public EmployeeViewDTO ToEmployeeViewDTO(Employee employee);
    }

    [Mapper]
    public partial class EmployeeMapper : IEmployeeMapper
    {
        public partial EmployeeDTO From(Employee employee);

        public partial Employee From(EmployeeDTO employee);

        [UseMapper]
        private readonly IDepartmentMapper _departmentMapper = new DepartmentMapper();

        // Implement the partial method to fix CS8795
        public EmployeeViewDTO ToEmployeeViewDTO(Employee employee)
        {
            if (employee == null) return null;
            return new EmployeeViewDTO
            {
                Id = employee.Id,
                FullName = employee.FullName,
                Email = employee.Email,
                Address = employee.Address,
                Gender = employee.Gender,
                PhoneNumber = employee.PhoneNumber,
                JobStatus = employee.JobStatus,
                DateOfBirth = employee.DateOfBirth,
                Salary = employee.Salary,
                Department = employee.Department != null ? _departmentMapper.From(employee.Department) : null




            };
        }
    }
}
