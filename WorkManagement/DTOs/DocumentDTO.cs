using WorkManagement.Models;

namespace WorkManagement.DTOs
{
    public class DocumentUploadDTO
    {
        public IFormFile? File { get; set; }
        public string Name { get; set; }
    }
    public class DocumentDTO
    {
        public int Id { get; set; }
        public string Path { get; set; }
        public string Filename { get; set; }
        public string Name { get; set; }
        public bool? IsDelete { get; set; }

        public DocumentDTO(Document Document)
        {
            Id = Document.Id;
            Path = Document.Path;
            Filename = Document.Filename;
            IsDelete = Document.IsDeleted;
            Name = Document.Name;
        }
        public DocumentDTO() { }
    }
    public class DocumentEditDTO
    {
        public int Id { get; set; }
        public string Path { get; set; }
        public string Name { get; set; }
        public bool? IsDelete { get; set; }
        public IFormFile File { get; set; }
    }
}
