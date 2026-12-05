using StockGuard.Domain;

namespace StockGuard.Tests;

public class ProductTests
{
	[Theory]
	[InlineData(15, 10, true, true)]
    [InlineData(10, 5, true, true)]
    [InlineData(10, 10, false, false)]
    [InlineData(10, 12, false, true)]
    [InlineData(10, 0, false, true)]
    [InlineData(10, -1, false, false)]
    [InlineData(0, 5, false, false)]
    [InlineData(15, 10, false, false)]
    public void CanPurchase_ShouldReturnExpectedResult(
        int availableStock, int quantity, bool expectedResult, bool isActive)
	{
        //Arrange
        Product product = new Product();
        product.StockQuantity = availableStock;
        product.IsActive = isActive;


        //Act
        bool result = product.CanPurchase(quantity);

        Assert.Equal(expectedResult, result);
    }

}
