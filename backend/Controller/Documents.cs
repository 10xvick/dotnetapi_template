

using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/documents")]
public class DocumentControl : ControllerBase
{
    [HttpGet("getall")]
    public ActionResult<List<Document>> GetAll(int page=1, int pageSize=20)
    {
        return Ok(DocumentService.getAll(page, pageSize));
    }

    [HttpGet("getbyid/{Id:int}")]
    public ActionResult<Document?> GetById(int Id)
    {
        var doc = DocumentService.getById(Id);
        if(doc != null) return Ok(doc);
        return NotFound();
    }

    [HttpPost("create")]
    public ActionResult<int> Create(DocumentDto doc)
    {
        return Ok(DocumentService.create(doc));
    }

    [HttpPatch("update/{Id:int}")]
    public ActionResult<bool> Update(int Id, DocumentDto doc)
    {
        var updated = DocumentService.update(Id, doc);
        return updated ? Ok(true) : NotFound();
    }

    [HttpDelete("delete/{Id:int}")]
    public ActionResult<bool> Delete(int Id)
    {
        var deleted = DocumentService.delete(Id);
        return deleted ? Ok(true) : NotFound();
    }

    [HttpGet("crash")]
    public ActionResult Crash()=>throw new
        Exception("custom crash trigger");


}