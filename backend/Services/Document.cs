

using System.ComponentModel.DataAnnotations;

static class DocumentService
{
    public static List<Document> documents = [
        new (name:"doc1",price:10),
        new (name:"doc2",price:11)
    ];

    public static List<Document> getAll(int page, int pageSize) => 
        documents.Skip(pageSize*(page-1)).Take(pageSize).ToList();

    public static Document? getById(int Id) =>
        documents.FirstOrDefault(doc=>doc.Id.Equals(Id));

    public static int create(DocumentDto doc)
    {
        var created = new Document(doc.name,doc.price);
        documents.Add( created );
        return created.Id;
    }
    

    public static bool update( int Id,DocumentDto prop)
    {
        var index = documents.FindIndex(e=>e.Id==Id);
        if( index == -1 ) return false;
        documents[index] = documents[index] with { name = prop.name, price= prop.price};
        return true;
    }

    public static bool delete(int id)
    {
        var count = documents.RemoveAll(e=>e.Id == id);
        return count>0;
    }

}

public record Document( string name="", int price = 0)
{
    public int Id {get;} = Random.Shared.Next(1000,9999);
    public bool free => price <= 0;
}

public record DocumentDto(string name,[Range(0,int.MaxValue)] int price);