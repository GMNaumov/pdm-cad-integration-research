var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();
var root = builder.Configuration["ResearchRoot"] ?? Path.Combine(app.Environment.ContentRootPath, "..");
var catalogue = new Catalogue(root);

app.UseDefaultFiles();
app.UseStaticFiles();

app.MapGet("/api/docs", () => catalogue.Tree);
app.MapGet("/api/docs/{**slug}", (string slug) =>
    catalogue.Documents.TryGetValue(slug, out var document)
        ? Results.Ok(new { document.Slug, document.Metadata, document.Markdown })
        : Results.NotFound());
app.MapGet("/api/links", (string? topic, string? system) => catalogue.Sources.Where(source =>
    (string.IsNullOrWhiteSpace(topic) || source.Topics.Contains(topic, StringComparer.OrdinalIgnoreCase)) &&
    (string.IsNullOrWhiteSpace(system) || source.Systems.Contains(system, StringComparer.OrdinalIgnoreCase))));
app.Run();
