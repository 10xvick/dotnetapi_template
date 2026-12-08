var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

builder.Services.AddControllers();

builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options=> options.SwaggerEndpoint("/openapi/v1.json","RagApi v1"));
}
else app.UseHttpsRedirection();

app.UseExceptionHandler();

app.MapGet("/health", ()=>"hello world!");
app.MapControllers();

app.Run();



