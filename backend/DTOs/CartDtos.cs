namespace PCBuilder.API.DTOs;

public class CartItemDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string ProductImageUrl { get; set; } = string.Empty;
    public decimal ProductPrice { get; set; }
    public int Quantity { get; set; }
    public decimal Subtotal => ProductPrice * Quantity;
    public string? SocketType { get; set; }
    public string? RamType { get; set; }
    public int WattageDraw { get; set; }
    public int WattageProvided { get; set; }
}

public class AddToCartDto
{
    public int ProductId { get; set; }
    public int Quantity { get; set; } = 1;
}

public class UpdateCartItemDto
{
    public int Quantity { get; set; }
}

public class BuildValidationResultDto
{
    public bool IsCompatible { get; set; }
    public int TotalEstimatedWatts { get; set; }
    public int RecommendedPsuWatts { get; set; }
    public List<string> Errors { get; set; } = new();
}