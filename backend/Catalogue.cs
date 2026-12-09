using System.Text.RegularExpressions;
using YamlDotNet.Serialization;
using YamlDotNet.Serialization.NamingConventions;

record Metadata(string Title, string[] Tags, string[] Systems, string Pattern, string Status, string[] Sources);
record Document(string Slug, Metadata Metadata, string Markdown);
record Node(string Title, string Slug, Metadata? Metadata, List<Node> Children);
record Source(string Id, string Title, string Url, string Type, string Relevance, string[] Topics, string[] Systems, string? Quote);

sealed class Catalogue
{
    private static readonly IDeserializer Yaml = new DeserializerBuilder()
        .WithNamingConvention(CamelCaseNamingConvention.Instance)
        .Build();

    public Dictionary<string, Document> Documents { get; } = new(StringComparer.Ordinal);
    public List<Node> Tree { get; } = [];
    public List<Source> Sources { get; } = [];

    public Catalogue(string root)
    {
        var sourceIds = new HashSet<string>(StringComparer.Ordinal);
        foreach (var path in Directory.GetFiles(Path.Combine(root, "links"), "*.md").Order(StringComparer.Ordinal))
        {
            foreach (var source in ReadSources(path))
            {
                if (!sourceIds.Add(source.Id))
                    throw new InvalidDataException($"Повтор источника {source.Id} в {path}");
                Sources.Add(source);
            }
        }

        var docs = Path.Combine(root, "docs");
        foreach (var path in Directory.GetFiles(docs, "*.md", SearchOption.AllDirectories).Order(StringComparer.Ordinal))
        {
            var slug = Path.GetRelativePath(docs, path)[..^3].Replace('\\', '/');
            var document = ReadDocument(path, slug);
            foreach (var id in document.Metadata.Sources)
                if (!sourceIds.Contains(id))
                    throw new InvalidDataException($"{path} — неизвестный источник {id}");
            Documents.Add(slug, document);
            AddToTree(document);
        }
    }

    private static Document ReadDocument(string path, string slug)
    {
        var lines = File.ReadAllLines(path);
        var end = lines.Length > 1 ? Array.IndexOf(lines, "---", 1) : -1;
        if (end < 1 || lines[0] != "---")
            throw new InvalidDataException($"{path} — требуются границы YAML frontmatter");

        // Deserialize through a writable DTO so YAML sequences and absent fields are distinguishable.
        Header header;
        try
        {
            header = Yaml.Deserialize<Header>(string.Join("\n", lines[1..end])) ?? new();
        }
        catch (YamlDotNet.Core.YamlException error)
        {
            throw new InvalidDataException($"{path} — {error.Message}", error);
        }
        if (string.IsNullOrWhiteSpace(header.Title) || string.IsNullOrWhiteSpace(header.Status) ||
            string.IsNullOrWhiteSpace(header.Pattern) || header.Systems is null || header.Sources is null)
            throw new InvalidDataException($"{path} — проверьте обязательные поля frontmatter");
        var tags = header.Tags ?? header.Systems.Append(header.Pattern).Distinct().ToArray();
        var meta = new Metadata(header.Title, tags, header.Systems, header.Pattern, header.Status, header.Sources);
        return new Document(slug, meta, string.Join("\n", lines[(end + 1)..]).Trim());
    }

    private void AddToTree(Document document)
    {
        var children = Tree;
        var prefix = "";
        foreach (var segment in document.Slug.Split('/').SkipLast(1))
        {
            prefix = prefix.Length == 0 ? segment : $"{prefix}/{segment}";
            var folder = children.Find(node => node.Metadata is null && node.Slug == prefix);
            if (folder is null)
            {
                folder = new Node(segment, prefix, null, []);
                children.Add(folder);
            }
            children = folder.Children;
        }
        children.Add(new Node(document.Metadata.Title, document.Slug, document.Metadata, []));
    }

    private static IEnumerable<Source> ReadSources(string path)
    {
        var sections = Regex.Split(File.ReadAllText(path).ReplaceLineEndings("\n"), @"(?m)^## ");
        foreach (var section in sections.Skip(1))
        {
            var lines = section.Split('\n');
            var title = lines[0].Trim();
            var fields = new Dictionary<string, string>();
            foreach (var line in lines.Skip(1))
            {
                var match = Regex.Match(line, @"^- \*\*(.+?):\*\*\s*(.+)$");
                if (match.Success)
                    fields.Add(match.Groups[1].Value, match.Groups[2].Value.Trim());
            }
            string Field(string name) => fields.TryGetValue(name, out var value) ? value :
                throw new InvalidDataException($"{path} / {title} — пропущено поле {name}");
            string[] Terms(string name) => fields.TryGetValue(name, out var terms)
                ? terms.Split(',', StringSplitOptions.TrimEntries | StringSplitOptions.RemoveEmptyEntries) : [];
            var anchor = Regex.Replace(title.ToLowerInvariant(), @"[^\p{L}\p{N} -]", "").Replace(' ', '-');
            var id = $"links/{Path.GetFileNameWithoutExtension(path)}#{anchor}";
            var url = Field("URL");
            if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) || uri.Scheme is not ("https" or "http"))
                throw new InvalidDataException($"{id} — некорректный URL");
            yield return new Source(id, title, url, Field("Тип"), Field("Релевантность"),
                Terms("Темы"), Terms("Системы"), fields.GetValueOrDefault("Цитата"));
        }
    }

    private sealed class Header
    {
        public string? Title { get; set; }
        public string[]? Tags { get; set; }
        public string[]? Systems { get; set; }
        public string? Pattern { get; set; }
        public string? Status { get; set; }
        public string[]? Sources { get; set; }
    }
}
