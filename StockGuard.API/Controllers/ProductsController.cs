using Microsoft.AspNetCore.Mvc;
using StockGuard.Application.DTOs.Products;
using StockGuard.Application.Interfaces;

namespace StockGuard.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;
        public ProductsController(IProductService productService) 
        {
            _productService = productService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllProducts()
        {
            var products = await _productService.GetAllProductsAsync();

            return Ok(products);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetProductById(int id)
        {
            var product = await _productService.GetProductByIdAsync(id);

            if (product == null)
                return NotFound();

            return Ok(product);
        }

        [HttpPost]
        public async Task<IActionResult> CreateProduct([FromBody] CreateProductRequestDto createProductRequestDto)
        {
           var product = await _productService.CreateProductAsync(createProductRequestDto);

            return CreatedAtAction(
                nameof(GetProductById),
                new { id = product.ProductId },
                product);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateProduct(int id, UpdateProductRequestDto updateProductRequestDto)
        {
            var updatedProduct = await _productService.UpdateProductAsync(id, updateProductRequestDto);

            if (updatedProduct == null)
                return NotFound();

            return Ok(updatedProduct);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeactivateProduct(int id)
        {
            var product = await _productService.DeactivateProductAsync(id);

            return !product ? NotFound() : NoContent();
        }

        [HttpPost("bulk")]
        public async Task<IActionResult> CreateProducts(
        [FromBody] List<CreateProductRequestDto> products)
        {
            if (products == null || products.Count == 0)
                return BadRequest("At least one product is required.");

            var createdProducts = new List<object>();

            foreach (var productDto in products)
            {
                var product = await _productService.CreateProductAsync(productDto);
                createdProducts.Add(product);
            }

            return Ok(createdProducts);
        }
    }
}
