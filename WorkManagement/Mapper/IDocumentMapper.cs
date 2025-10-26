using WorkManagement.DTOs;
using WorkManagement.Models;
using Riok.Mapperly.Abstractions;

namespace WorkManagement.Mappers
{
    public interface IDocumentMapper
    {
        public DocumentDTO From(Document Document);
    }
    [Mapper]
    public partial class DocumentMapper : IDocumentMapper
    {
        public partial DocumentDTO From(Document Document);
    }
}
