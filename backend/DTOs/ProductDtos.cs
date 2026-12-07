namespace PCBuilder.API.DTOs;

public class ProductDto
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public string CategorySlug { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
    public string Sku { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? SocketType { get; set; }
    public string? RamType { get; set; }
    public int WattageDraw { get; set; }
    public int WattageProvided { get; set; }
    public bool IsActive { get; set; }
}

public class CreateProductDto
{
    public int CategoryId { get; set; }
    public string Sku { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? SocketType { get; set; }
    public string? RamType { get; set; }
    public int WattageDraw { get; set; }
    public int WattageProvided { get; set; }
    public bool IsActive { get; set; } = true;
}

public class UpdateProductDto
{
    public int CategoryId { get; set; }
    public string Sku { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Brand { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public string? SocketType { get; set; }
    public string? RamType { get; set; }
    public int WattageDraw { get; set; }
    public int WattageProvided { get; set; }
    public bool IsActive { get; set; }
}

public class ProductFilterDto
{
    public string? CategorySlug { get; set; }
    public string? Search { get; set; }
    public string? SocketType { get; set; }
    public string? RamType { get; set; }
}