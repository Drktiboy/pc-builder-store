using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Data;
using PCBuilder.API.DTOs;
using PCBuilder.API.Models;

namespace PCBuilder.API.Services;

public interface IProductService
{
    Task<List<ProductDto>> GetProductsAsync(ProductFilterDto? filter = null);
    Task<ProductDto?> GetProductByIdAsync(int id);
    Task<ProductDto> CreateProductAsync(CreateProductDto dto);
    Task<ProductDto?> UpdateProductAsync(int id, UpdateProductDto dto);
    Task<bool> DeleteProductAsync(int id);
}

public class ProductService : IProductService
{
    private readonly AppDbContext _context;

    public ProductService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<List<ProductDto>> GetProductsAsync(ProductFilterDto? filter = null)
    {
        var query = _context.Products
            .Include(p => p.Category)
            .Where(p => p.IsActive)
            .AsQueryable();

        if (filter != null)
        {
            if (!string.IsNullOrEmpty(filter.CategorySlug))
            {
                query = query.Where(p => p.Category!.Slug == filter.CategorySlug);
            }

            if (!string.IsNullOrEmpty(filter.Search))
            {
                var search = filter.Search.ToLower();
                query = query.Where(p => p.Name.ToLower().Contains(search) ||
                                        p.Brand.ToLower().Contains(search) ||
                                        p.Description.ToLower().Contains(search));
            }

            if (!string.IsNullOrEmpty(filter.SocketType))
            {
                query = query.Where(p => p.SocketType == filter.SocketType);
            }

            if (!string.IsNullOrEmpty(filter.RamType))
            {
                query = query.Where(p => p.RamType == filter.RamType);
            }
        }

        var products = await query.OrderBy(p => p.Name).ToListAsync();
        return products.Select(MapToDto).ToList();
    }

    public async Task<ProductDto?> GetProductByIdAsync(int id)
    {
        var product = await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Id == id);

        return product != null ? MapToDto(product) : null;
    }

    public async Task<ProductDto> CreateProductAsync(CreateProductDto dto)
    {
        // Check SKU unique
        if (await _context.Products.AnyAsync(p => p.Sku == dto.Sku))
        {
            throw new InvalidOperationException("El SKU ya existe");
        }

        var category = await _context.Categories.FindAsync(dto.CategoryId);
        if (category == null)
        {
            throw new InvalidOperationException("Categoría no encontrada");
        }

        var product = new Product
        {
            CategoryId = dto.CategoryId,
            Sku = dto.Sku,
            Name = dto.Name,
            Brand = dto.Brand,
            Description = dto.Description,
            Price = dto.Price,
            Stock = dto.Stock,
            ImageUrl = dto.ImageUrl,
            SocketType = dto.SocketType,
            RamType = dto.RamType,
            WattageDraw = dto.WattageDraw,
            WattageProvided = dto.WattageProvided,
            IsActive = dto.IsActive
        };

        _context.Products.Add(product);
        await _context.SaveChangesAsync();

        await _context.Entry(product).Reference(p => p.Category).LoadAsync();
        return MapToDto(product);
    }

    public async Task<ProductDto?> UpdateProductAsync(int id, UpdateProductDto dto)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return null;

        // Check SKU unique (excluding current)
        if (await _context.Products.AnyAsync(p => p.Sku == dto.Sku && p.Id != id))
        {
            throw new InvalidOperationException("El SKU ya existe");
        }

        var category = await _context.Categories.FindAsync(dto.CategoryId);
        if (category == null)
        {
            throw new InvalidOperationException("Categoría no encontrada");
        }

        product.CategoryId = dto.CategoryId;
        product.Sku = dto.Sku;
        product.Name = dto.Name;
        product.Brand = dto.Brand;
        product.Description = dto.Description;
        product.Price = dto.Price;
        product.Stock = dto.Stock;
        product.ImageUrl = dto.ImageUrl;
        product.SocketType = dto.SocketType;
        product.RamType = dto.RamType;
        product.WattageDraw = dto.WattageDraw;
        product.WattageProvided = dto.WattageProvided;
        product.IsActive = dto.IsActive;

        await _context.SaveChangesAsync();

        await _context.Entry(product).Reference(p => p.Category).LoadAsync();
        return MapToDto(product);
    }

    public async Task<bool> DeleteProductAsync(int id)
    {
        var product = await _context.Products.FindAsync(id);
        if (product == null) return false;

        // Soft delete
        product.IsActive = false;
        await _context.SaveChangesAsync();
        return true;
    }

    private ProductDto MapToDto(Product product)
    {
        return new ProductDto
        {
            Id = product.Id,
            CategoryId = product.CategoryId,
            CategorySlug = product.Category?.Slug ?? string.Empty,
            CategoryName = product.Category?.Name ?? string.Empty,
            Sku = product.Sku,
            Name = product.Name,
            Brand = product.Brand,
            Description = product.Description,
            Price = product.Price,
            Stock = product.Stock,
            ImageUrl = product.ImageUrl,
            SocketType = product.SocketType,
            RamType = product.RamType,
            WattageDraw = product.WattageDraw,
            WattageProvided = product.WattageProvided,
            IsActive = product.IsActive
        };
    }
}