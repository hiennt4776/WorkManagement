using log4net;
using log4net.Config;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.Configuration;
using System.Text;
using WorkManagement.Constants;
using WorkManagement.Filters;
using WorkManagement.Mapper;
using WorkManagement.Mappers;
using WorkManagement.Models;
using WorkManagement.Services;
using WorkManagement.Utils;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.


// configure log system
XmlConfigurator.Configure(new FileInfo("log4net.xml"));

// Get rid of error of ExcelDataReader
Encoding.RegisterProvider(CodePagesEncodingProvider.Instance);


// Add services to the container.

builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IDepartmentService, DepartmentService>();
builder.Services.AddScoped<IDocumentService, DocumentService>();
builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IEmployeeService, EmployeeService>();
builder.Services.AddScoped<ITaskService, TaskService>();
//Mappers

builder.Services.AddScoped<IDepartmentMapper, DepartmentMapper>();
builder.Services.AddScoped<IDocumentMapper, DocumentMapper>();
builder.Services.AddScoped<IProjectMapper, ProjectMapper>();
builder.Services.AddScoped<IEmployeeMapper, EmployeeMapper>();
builder.Services.AddScoped<IProjectTaskMapper, ProjectTaskMapper>();
builder.Services.AddScoped<IRoleMapper, RoleMapper>();
builder.Services.AddScoped<ITaskMapper, TaskMapper>();
builder.Services.AddScoped<IUserMapper, UserMapper>();

builder.Services.AddControllersWithViews();


//Utils
builder.Services.AddScoped<IFileUtils, FileUtils>();

//Configuration
var dbConnection = builder.Configuration.GetConnectionString("WorkManagementConnection");
var secretKey = builder.Configuration.GetValue<string>("Application:Auth:SecretKey");
var issuer = builder.Configuration.GetValue<string>("Application:Auth:Issuer");

builder.Services.AddDbContext<WorkManagementContext>(option =>
    option.UseSqlServer(dbConnection,
            providerOptions => providerOptions.EnableRetryOnFailure()));
var MyAllowSpecificOrigins = "_myAllowSpecificOrigins";
builder.Services.AddCors(options =>
{
    options.AddPolicy(name: MyAllowSpecificOrigins,
                      policy =>
                      {
                          policy.AllowAnyOrigin()
                          .AllowAnyHeader()
                          .AllowAnyMethod()
                          .WithExposedHeaders("X-Pagination");
                      });
});
builder.Services.AddControllers(options =>
{
    options.Filters.Add<HttpResponseExceptionFilter>();
}); ;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = issuer,
            ValidAudience = issuer,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey))
        };
    });
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy(AuthPolicy.RoleBasedPolicy, policy => policy.RequireClaim(JWTClaims.ROLES));

});
builder.Services.AddHttpContextAccessor();
var app = builder.Build();


// Learn more about configuring Swagger/OpenAPI at https://aka.ms/aspnetcore/swashbuckle
//builder.Services.AddEndpointsApiExplorer();




// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
}


app.UseStaticFiles();

app.UseRouting();

app.UseCors(MyAllowSpecificOrigins);

//app.UseHttpsRedirection();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

ILog _logger = LogManager.GetLogger(typeof(WebApplication));
_logger.Info("Application has been started.");

//app.MapControllers();

app.Run();
