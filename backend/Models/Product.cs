namespace PCBuilder.API.Models;

public class Product
{
    public int Id { get; set; }
    public int CategoryId { get; set; }
    public Category? Category { get; set; }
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