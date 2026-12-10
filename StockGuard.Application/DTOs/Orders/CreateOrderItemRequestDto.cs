using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace StockGuard.Application.DTOs.Orders;
public class CreateOrderItemRequestDto
{
    public int ProductId { get; set; }
    [Range(1, int.MinValue)]
    public int Quantity { get; set; }
}
