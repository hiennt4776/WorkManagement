using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace WorkManagement.DTOs
{
    public class RoleDTO
    {
        [JsonPropertyName("id")]
        public int Id { get; set; }

        [JsonPropertyName("roleName")]
        public string RoleName { get; set; }
    }
}
