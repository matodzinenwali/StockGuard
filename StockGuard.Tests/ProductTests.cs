using StockGuard.Domain;

namespace StockGuard.Tests;

public class ProductTests
{
	[Theory]
	[InlineData(15, 10, true)]
    [InlineData(10, 5, true)]
    [InlineData(10, 10, true)]
    [InlineData(10, 12, false)]
    [InlineData(10, 0, false)]
    [InlineData(10, -1, false)]
    [InlineData(0, 5, false)]
	public void CanPurchase_ShouldReturnExpectedResult(
        int availableStock, int quantity, bool expectedResult)
	{
        //Arrange
        Product product = new Product();
        product.AvailableStock = availableStock;


        //Act
        bool result = product.CanPurchase(quantity);

        Assert.Equal(expectedResult, result);
    }

}
