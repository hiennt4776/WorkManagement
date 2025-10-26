using WorkManagement.DTOs;
using WorkManagement.Models;
using Riok.Mapperly.Abstractions;

namespace WorkManagement.Mapper
{
    public interface ITaskMapper
    {
        TaskViewDTO From(Models.Task task);
        //Models.Task From(TaskViewDTO task);
        TaskViewDTO ToTaskViewDTO(Models.Task task);

    }

    [Mapper]
    public partial class TaskMapper : ITaskMapper
    {
        [UseMapper]
        private readonly IEmployeeMapper _employeeMapper = new EmployeeMapper();
        // Ánh xạ từ Models.Task sang TaskDTO
        public partial TaskViewDTO From(Models.Task task);

        public partial TaskViewDTO ToTaskViewDTO(Models.Task task);

        // Ánh xạ từ TaskDTO sang Models.Task
        //public partial Models.Task From(TaskViewDTO task);
    }
}
