using Microsoft.AspNetCore.Mvc;
using university_c_api.Services;

namespace university_c_api.Controllers;

[ApiController]
[Route("api/upds/students")]
public class UpdsStudentsController : ControllerBase
{
    private readonly StudentService _studentService;

    public UpdsStudentsController(StudentService studentService)
    {
        _studentService = studentService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        return Ok(await _studentService.GetAllAsync());
    }

    [HttpGet("active")]
    public async Task<IActionResult> GetActive()
    {
        return Ok(await _studentService.GetActiveAsync());
    }

    [HttpGet("ci/{ci}")]
    public async Task<IActionResult> GetByIdentity(string ci)
    {
        return Ok(await _studentService.GetByIdentityAsync(ci));
    }

    [HttpGet("verify/{code}")]
    public async Task<IActionResult> Verify(string code)
    {
        var result = await _studentService.VerifyEnrollmentAsync(code);
        if (result is null)
        {
            return NotFound(new { message = "Registro UPDS no encontrado" });
        }
        return Ok(result);
    }

    [HttpGet("{code}")]
    public async Task<IActionResult> GetByCode(string code)
    {
        var student = await _studentService.GetByCodeAsync(code);
        if (student is null)
        {
            return NotFound(new { message = "Estudiante no encontrado" });
        }
        return Ok(student);
    }
}
