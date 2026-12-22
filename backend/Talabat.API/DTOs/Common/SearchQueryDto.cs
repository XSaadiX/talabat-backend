using System.ComponentModel.DataAnnotations;

namespace Talabat.API.DTOs.Common;

// Query string shared by the management lists: ?search=pizza&page=1&pageSize=8
public class SearchQueryDto
{
    public string? Search { get; set; }

    [Range(1, int.MaxValue)]
    public int Page { get; set; } = 1;

    [Range(1, 100)]
    public int PageSize { get; set; } = 8;
}
