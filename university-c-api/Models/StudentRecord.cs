using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace university_c_api.Models;

public class StudentRecord
{
    [Key]
    [JsonIgnore]
    public int Id { get; set; }

    [Required]
    [MaxLength(30)]
    [JsonPropertyName("est_code")]
    public string EstCode { get; set; } = string.Empty;

    [Required]
    [MaxLength(30)]
    [JsonPropertyName("number_identify")]
    public string NumberIdentify { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    [JsonPropertyName("first_name")]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    [JsonPropertyName("last_name")]
    public string LastName { get; set; } = string.Empty;

    [Required]
    [MaxLength(150)]
    [JsonPropertyName("program")]
    public string Program { get; set; } = string.Empty;

    [JsonPropertyName("semester")]
    public int Semester { get; set; }

    [JsonPropertyName("final_score")]
    public double FinalScore { get; set; }

    [Required]
    [MaxLength(20)]
    [JsonPropertyName("status_code")]
    public string StatusCode { get; set; } = "VIGENTE";
}
