using BCrypt.Net;
using Microsoft.EntityFrameworkCore;
using PCBuilder.API.Models;

namespace PCBuilder.API.Data;

public static class DbInitializer
{
    public static void Initialize(AppDbContext context)
    {
        context.Database.EnsureCreated();

        if (context.Users.Any()) return; // Already seeded

        // ===== USERS =====
        var admin = new User
        {
            FullName = "Administrador",
            Email = "admin@pcbuilder.mx",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin123!"),
            Role = "admin",
            WalletBalance = 0,
            CreatedAt = DateTime.UtcNow
        };

        var logistica = new User
        {
            FullName = "Logística",
            Email = "logistica@pcbuilder.mx",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Logistica123!"),
            Role = "logistica",
            WalletBalance = 0,
            CreatedAt = DateTime.UtcNow
        };

        var cliente = new User
        {
            FullName = "Cliente Demo",
            Email = "cliente@pcbuilder.mx",
            PasswordHash = BCrypt.Net.BCrypt.HashPassword("Cliente123!"),
            Role = "cliente",
            WalletBalance = 25000.00m,
            CreatedAt = DateTime.UtcNow
        };

        context.Users.AddRange(admin, logistica, cliente);
        context.SaveChanges();

        // ===== CATEGORIES =====
        var categorias = new List<Category>
        {
            new Category { Name = "Procesadores", Slug = "procesadores", Description = "CPUs para tu PC", RequiresCompatibilityCheck = true },
            new Category { Name = "Tarjetas Madre", Slug = "tarjetas-madre", Description = "Motherboards compatibles", RequiresCompatibilityCheck = true },
            new Category { Name = "Memoria RAM", Slug = "memoria-ram", Description = "Módulos de memoria", RequiresCompatibilityCheck = true },
            new Category { Name = "Tarjetas Gráficas", Slug = "tarjetas-graficas", Description = "GPUs para gaming y trabajo", RequiresCompatibilityCheck = false },
            new Category { Name = "Fuentes de Poder", Slug = "fuentes-de-poder", Description = "PSU para alimentar tu build", RequiresCompatibilityCheck = false },
            new Category { Name = "Periféricos", Slug = "perifericos", Description = "Accesorios y periféricos", RequiresCompatibilityCheck = false }
        };

        context.Categories.AddRange(categorias);
        context.SaveChanges();

        var catProcesadores = context.Categories.First(c => c.Slug == "procesadores");
        var catMotherboards = context.Categories.First(c => c.Slug == "tarjetas-madre");
        var catRam = context.Categories.First(c => c.Slug == "memoria-ram");
        var catGraficas = context.Categories.First(c => c.Slug == "tarjetas-graficas");
        var catFuentes = context.Categories.First(c => c.Slug == "fuentes-de-poder");
        var catPerifericos = context.Categories.First(c => c.Slug == "perifericos");

        // ===== PRODUCTS =====
        var productos = new List<Product>
        {
            // Procesadores
            new Product
            {
                CategoryId = catProcesadores.Id,
                Sku = "CPU-AMD-7800X3D",
                Name = "AMD Ryzen 7 7800X3D",
                Brand = "AMD",
                Description = "Procesador de 8 núcleos y 16 hilos con tecnología 3D V-Cache, ideal para gaming.",
                Price = 7899.00m,
                Stock = 15,
                ImageUrl = "https://placehold.co/400x300/1a1a2e/ffffff?text=AMD+Ryzen+7+7800X3D",
                SocketType = "AM5",
                RamType = "DDR5",
                WattageDraw = 120,
                WattageProvided = 0,
                IsActive = true
            },
            new Product
            {
                CategoryId = catProcesadores.Id,
                Sku = "CPU-INT-14700K",
                Name = "Intel Core i7-14700K",
                Brand = "Intel",
                Description = "Procesador de 20 núcleos (8P + 12E) y 28 hilos, alta performance para gaming y creación.",
                Price = 8499.00m,
                Stock = 12,
                ImageUrl = "https://placehold.co/400x300/0071c5/ffffff?text=Intel+Core+i7-14700K",
                SocketType = "LGA1700",
                RamType = "DDR5",
                WattageDraw = 150,
                WattageProvided = 0,
                IsActive = true
            },
            new Product
            {
                CategoryId = catProcesadores.Id,
                Sku = "CPU-AMD-7600X",
                Name = "AMD Ryzen 5 7600X",
                Brand = "AMD",
                Description = "Procesador de 6 núcleos y 12 hilos, excelente relación precio-rendimiento para gaming.",
                Price = 4899.00m,
                Stock = 20,
                ImageUrl = "https://placehold.co/400x300/1a1a2e/ffffff?text=AMD+Ryzen+5+7600X",
                SocketType = "AM5",
                RamType = "DDR5",
                WattageDraw = 105,
                WattageProvided = 0,
                IsActive = true
            },

            // Tarjetas Madre
            new Product
            {
                CategoryId = catMotherboards.Id,
                Sku = "MB-ASU-B650A",
                Name = "ASUS ROG STRIX B650-A GAMING WIFI",
                Brand = "ASUS",
                Description = "Motherboard ATX para socket AM5, soporta DDR5, WiFi 6E, PCIe 5.0.",
                Price = 4299.00m,
                Stock = 10,
                ImageUrl = "https://placehold.co/400x300/000000/ffffff?text=ASUS+ROG+STRIX+B650-A",
                SocketType = "AM5",
                RamType = "DDR5",
                WattageDraw = 40,
                WattageProvided = 0,
                IsActive = true
            },
            new Product
            {
                CategoryId = catMotherboards.Id,
                Sku = "MB-ASU-B760M",
                Name = "ASUS PRIME B760M-A D4",
                Brand = "ASUS",
                Description = "Motherboard Micro-ATX para socket LGA1700, soporta DDR4, ideal para builds compactos.",
                Price = 2899.00m,
                Stock = 15,
                ImageUrl = "https://placehold.co/400x300/000000/ffffff?text=ASUS+PRIME+B760M-A+D4",
                SocketType = "LGA1700",
                RamType = "DDR4",
                WattageDraw = 40,
                WattageProvided = 0,
                IsActive = true
            },
            new Product
            {
                CategoryId = catMotherboards.Id,
                Sku = "MB-MSI-Z790",
                Name = "MSI MAG Z790 TOMAHAWK WIFI",
                Brand = "MSI",
                Description = "Motherboard ATX para socket LGA1700, DDR5, PCIe 5.0, WiFi 7, VRM robusto.",
                Price = 5499.00m,
                Stock = 8,
                ImageUrl = "https://placehold.co/400x300/000000/ffffff?text=MSI+MAG+Z790+TOMAHAWK",
                SocketType = "LGA1700",
                RamType = "DDR5",
                WattageDraw = 50,
                WattageProvided = 0,
                IsActive = true
            },

            // Memoria RAM
            new Product
            {
                CategoryId = catRam.Id,
                Sku = "RAM-COR-32GB-DDR5",
                Name = "Corsair Vengeance 32GB (2x16GB) DDR5 6000MHz",
                Brand = "Corsair",
                Description = "Kit de memoria DDR5 de alto rendimiento para plataformas AM5 y LGA1700.",
                Price = 2199.00m,
                Stock = 25,
                ImageUrl = "https://placehold.co/400x300/ff6b00/ffffff?text=Corsair+Vengeance+32GB+DDR5",
                SocketType = null,
                RamType = "DDR5",
                WattageDraw = 15,
                WattageProvided = 0,
                IsActive = true
            },
            new Product
            {
                CategoryId = catRam.Id,
                Sku = "RAM-KIN-16GB-DDR4",
                Name = "Kingston Fury Beast 16GB (2x8GB) DDR4 3200MHz",
                Brand = "Kingston",
                Description = "Memoria DDR4 confiable y económica para builds de gama media.",
                Price = 899.00m,
                Stock = 30,
                ImageUrl = "https://placehold.co/400x300/0052cc/ffffff?text=Kingston+Fury+16GB+DDR4",
                SocketType = null,
                RamType = "DDR4",
                WattageDraw = 10,
                WattageProvided = 0,
                IsActive = true
            },

            // Tarjetas Gráficas
            new Product
            {
                CategoryId = catGraficas.Id,
                Sku = "GPU-NVI-4070TIS",
                Name = "NVIDIA GeForce RTX 4070 Ti Super",
                Brand = "NVIDIA",
                Description = "Tarjeta gráfica de 16GB GDDR6X, DLSS 3, Ray Tracing, ideal para 1440p/4K.",
                Price = 15999.00m,
                Stock = 5,
                ImageUrl = "https://placehold.co/400x300/76b900/ffffff?text=NVIDIA+RTX+4070+Ti+Super",
                SocketType = null,
                RamType = null,
                WattageDraw = 285,
                WattageProvided = 0,
                IsActive = true
            },
            new Product
            {
                CategoryId = catGraficas.Id,
                Sku = "GPU-AMD-7800XT",
                Name = "AMD Radeon RX 7800 XT",
                Brand = "AMD",
                Description = "Tarjeta gráfica de 16GB GDDR6, excelente para gaming en 1440p alto.",
                Price = 11999.00m,
                Stock = 7,
                ImageUrl = "https://placehold.co/400x300/ed1c24/ffffff?text=AMD+Radeon+RX+7800+XT",
                SocketType = null,
                RamType = null,
                WattageDraw = 265,
                WattageProvided = 0,
                IsActive = true
            },

            // Fuentes de Poder
            new Product
            {
                CategoryId = catFuentes.Id,
                Sku = "PSU-COR-CV550",
                Name = "Corsair CV550 550W 80 Plus Bronze",
                Brand = "Corsair",
                Description = "Fuente de poder confiable de 550W, certificación 80 Plus Bronze, cables negros.",
                Price = 899.00m,
                Stock = 20,
                ImageUrl = "https://placehold.co/400x300/ffcc00/000000?text=Corsair+CV550+550W",
                SocketType = null,
                RamType = null,
                WattageDraw = 0,
                WattageProvided = 550,
                IsActive = true
            },
            new Product
            {
                CategoryId = catFuentes.Id,
                Sku = "PSU-COR-RM850E",
                Name = "Corsair RM850e 850W 80 Plus Gold Full Modular",
                Brand = "Corsair",
                Description = "Fuente de poder totalmente modular de 850W, certificación Gold, condensadores japoneses 105°C.",
                Price = 2499.00m,
                Stock = 12,
                ImageUrl = "https://placehold.co/400x300/ffcc00/000000?text=Corsair+RM850e+850W",
                SocketType = null,
                RamType = null,
                WattageDraw = 0,
                WattageProvided = 850,
                IsActive = true
            },

            // Periféricos
            new Product
            {
                CategoryId = catPerifericos.Id,
                Sku = "PER-LOG-GPX",
                Name = "Logitech G Pro X Superlight",
                Brand = "Logitech",
                Description = "Mouse gaming inalámbrico ultra ligero (<63g), sensor HERO 25K, 70 horas de batería.",
                Price = 2899.00m,
                Stock = 18,
                ImageUrl = "https://placehold.co/400x300/000000/ffffff?text=Logitech+G+Pro+X+Superlight",
                SocketType = null,
                RamType = null,
                WattageDraw = 0,
                WattageProvided = 0,
                IsActive = true
            },
            new Product
            {
                CategoryId = catPerifericos.Id,
                Sku = "PER-KEY-K2",
                Name = "Teclado Mecánico Keychron K2 (Versión 2)",
                Brand = "Keychron",
                Description = "Teclado mecánico inalámbrico 75%, switches Gateron G Pro, RGB, compatibilidad Mac/Windows.",
                Price = 1899.00m,
                Stock = 22,
                ImageUrl = "https://placehold.co/400x300/000000/ffffff?text=Keychron+K2+Mechanical",
                SocketType = null,
                RamType = null,
                WattageDraw = 0,
                WattageProvided = 0,
                IsActive = true
            }
        };

        context.Products.AddRange(productos);
        context.SaveChanges();

        // ===== CUPONES =====
        var cupones = new List<Coupon>
        {
            new Coupon { Code = "BIENVENIDO10", DiscountPercent = 10, MaxUses = 100, CurrentUses = 0, ExpiresAt = DateTime.UtcNow.AddYears(1), IsActive = true },
            new Coupon { Code = "GAMER15", DiscountPercent = 15, MaxUses = 50, CurrentUses = 0, ExpiresAt = DateTime.UtcNow.AddYears(1), IsActive = true },
            new Coupon { Code = "CUPON2020", DiscountPercent = 20, MaxUses = 10, CurrentUses = 0, ExpiresAt = new DateTime(2020, 12, 31), IsActive = true }
        };

        context.Coupons.AddRange(cupones);
        context.SaveChanges();
    }
}