
using Microsoft.AspNetCore.Mvc;
using StockGuard.Application.DTOs.Orders;
using StockGuard.Application.Interfaces;

namespace StockGuard.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrdersController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        [HttpPost]
        public async Task<IActionResult> CreateOrder(
            [FromBody] CreateOrderRequestDto request)
        {
            var order = await _orderService.CreateOrderAsync(request);

            return Ok(order);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderById(int id)
        {
            // I'll implement this once the order retrieval method exists.
            return NotFound();
        }
    }
}
