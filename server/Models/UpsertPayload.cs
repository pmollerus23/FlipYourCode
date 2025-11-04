using System.Collections.Generic;

namespace server.Models
{
    public class UpsertPayload
    {
        public List<Doc> Docs { get; set; } = new();
    }

    public class Doc
    {
        public string DocId { get; set; } = string.Empty;
        public string? Section { get; set; }
        public List<string> Chunks { get; set; } = new();
    }
}
