using log4net;
using Microsoft.EntityFrameworkCore;
using WorkManagement.Constants;
using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Mappers;
using WorkManagement.Models;
using WorkManagement.Utils;
using System.Net;
using System;
using System.Threading.Tasks;

namespace WorkManagement.Services
{
    public interface IDocumentService
    {
        Task<DocumentDTO[]> UploadAsync(int id, DocumentUploadDTO[] DocumentDTO);
        Task<DocumentDTO[]> FindAllAsync(int id);
        Task<byte[]> DownloadAsync(int id, int DocumentId);
        Task<DocumentDTO> GetAsync(int id, int DocumentId);
    }

    public class DocumentService : IDocumentService
    {
        private readonly WorkManagementContext _context;
        private readonly IDocumentMapper _documentMapper;
        private readonly IUserService _userService;
        private readonly IFileUtils _fileUtils;

        public DocumentService(
            WorkManagementContext context,
            IDocumentMapper documentMapper,
            IFileUtils fileUtils,
            IUserService userService
        )
        {
            _context = context;
            _documentMapper = documentMapper;
            _fileUtils = fileUtils;
            _userService = userService;
        }

        public async Task<byte[]> DownloadAsync(int projectId, int documentId)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null)
            {
                throw new IllegalArgumentException("Project not exist.");
            }

            var document = await _context.Documents.FindAsync(documentId);
            if (document == null)
            {
                throw new IllegalArgumentException("Document not exist.");
            }

            // giả sử _fileUtils.Download vẫn sync
            return _fileUtils.Download(document.Path);
        }

        public async Task<DocumentDTO[]> FindAllAsync(int projectId)
        {
            var project = await _context.Projects
                .Include(d => d.Documents)
                .Where(d => d.Id == projectId)
                .SingleOrDefaultAsync();

            if (project == null)
            {
                throw new IllegalArgumentException("Project not exist.");
            }

            return project.Documents
                .Select(t => _documentMapper.From(t))
                .ToArray();
        }

        public async Task<DocumentDTO> GetAsync(int projectId, int documentId)
        {
            var project = await _context.Projects.FindAsync(projectId);
            if (project == null)
            {
                throw new IllegalArgumentException("Project not exist.");
            }

            var document = await _context.Documents.FindAsync(documentId);
            if (document == null)
            {
                throw new IllegalArgumentException("Document not exist.");
            }

            return _documentMapper.From(document);
        }

        public async Task<DocumentDTO[]> UploadAsync(int projectId, DocumentUploadDTO[] documentUploadDTOs)
        {
            var project = await _context.Projects
                .Include(d => d.Documents)
                .Where(d => d.Id == projectId)
                .SingleOrDefaultAsync();

            if (project == null)
            {
                throw new IllegalArgumentException("Project not exist.");
            }

            var result = new List<Document>();
            foreach (var documentDTO in documentUploadDTOs)
            {
                var formFile = documentDTO.File;
                if (formFile.Length > 0)
                {
                    var documentPrefix = Path.Combine("project", projectId.ToString());
                    var fileName = _fileUtils.Upload(documentPrefix, formFile); // giả sử sync
                    result.Add(new Document
                    {
                        Project = project,
                        Path = Path.Combine(documentPrefix, fileName),
                        Filename = formFile.FileName,
                        Name = documentDTO.Name,
                        CreatedBy = _userService.GetCurrentUserAsync().Id,
                        CreatedDate = DateTime.Now,
                        IsDeleted = false
                    });
                }
            }

            _context.Update(project);
            await _context.Documents.AddRangeAsync(result);
            await _context.SaveChangesAsync();

            return result.Select(doc => _documentMapper.From(doc)).ToArray();
        }
    }
}
