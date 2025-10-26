using Microsoft.EntityFrameworkCore;
using WorkManagement.DTOs;
using WorkManagement.Exceptions;
using WorkManagement.Models;

namespace WorkManagement.Utils
{
    public interface IFileUtils
    {
        string Upload(string prefixPath, IFormFile formFile);
        byte[] Download(string url);
        string Edit(string url, IFormFile formFile);
    }
    public class FileUtils : IFileUtils
    {
        private readonly IConfiguration _configuration;
        private readonly string _rootUploadDir;
        public FileUtils(IConfiguration configuration)
        {
            _configuration = configuration;
            _rootUploadDir = Path.GetFullPath(_configuration.GetValue<string>("Application:UploadDir"));
            if (_rootUploadDir == null)
            {
                throw new Exception("Document save folder not configured..");
            }
        }
        public byte[] Download(string url)
        {
            return File.ReadAllBytes(Path.Combine(_rootUploadDir, url));
        }

        public string Edit(string url, IFormFile formFile)
        {
            var extension = Path.GetExtension(formFile.FileName);
            var isFileNameInvalid = Path.GetInvalidFileNameChars().Any(c => formFile.FileName.Contains(c));
            if (isFileNameInvalid)
            {
                throw new IllegalArgumentException("Invalid document name.");
            }
            var randomFileName = $"{Guid.NewGuid()}{extension}";
            var filePath = Path.Combine(_rootUploadDir, url);
            var newFilePath = Path.Combine(_rootUploadDir, randomFileName);
            using (var stream = File.Open(filePath, FileMode.Truncate))
            {
                formFile.CopyTo(stream);
            }
            File.Move(filePath, newFilePath);
            return newFilePath;
        }

        public string Upload(string prefixPath, IFormFile formFile)
        {
            var extension = Path.GetExtension(formFile.FileName);
            var isFileNameInvalid = Path.GetInvalidFileNameChars().Any(c => formFile.FileName.Contains(c));
            if (isFileNameInvalid)
            {
                throw new IllegalArgumentException("Invalid document name.");
            }
            var randomFileName = $"{Guid.NewGuid()}{extension}";
            var prefixDirPath = Path.Combine(_rootUploadDir, prefixPath);
            Directory.CreateDirectory(prefixDirPath);
            var filePath = Path.Combine(prefixDirPath, randomFileName);
            using (var stream = File.Create(filePath))
            {
                formFile.CopyTo(stream);
                return randomFileName;
            }
        }
    }
}
