# Shopify Product Price Scraper

**Extract structured product data (prices, variants, SKUs, inventory) instantly from any Shopify store without HTML scraping overhead.**

Are you tracking a competitor's pricing strategy? Are you a dropshipper trying to import products into your own store? Scraping eCommerce HTML is notoriously difficult because layouts change constantly.

This actor uses a completely different, highly-advanced strategy: It interfaces directly with Shopify's native JSON endpoints. This means it can extract perfectly structured, 100% accurate data at lightning speeds, without rendering a single webpage.

## What can this Actor do?

- ✅ **Variant-Level Extraction** - It doesn't just get the main product price. It extracts *every single variant* of the product (e.g., Red/Large, Blue/Small) along with their specific prices, SKUs, and inventory availability.
- ✅ **Discount Tracking** - Automatically captures the `compareAtPrice` so you can easily track which products are on sale.
- ✅ **Lightning Fast & Unbreakable** - Because it parses JSON instead of HTML CSS selectors, this actor will never break when the store owner changes their website theme.
- ✅ **Bulk Extraction** - Pass in a list of 50 different Shopify stores and it will elegantly extract all of their catalogs in minutes.

## Why use this Actor?

- 🎯 **Competitor Price Monitoring** - Track exactly when your competitors put products on sale or change their pricing.
- 🤝 **Inventory Tracking** - Monitor the `available` flag to see when products go out of stock.
- 📊 **Dropshipping** - Quickly export entire Shopify store catalogs to import them into your own eCommerce platform.

## How to use it

1. Enter a list of Shopify store URLs into the **Shopify Store URLs** field.
   - *(e.g., `https://colourpop.com`, `https://gymshark.com`)*
2. Set the **Max Products Per Store** limit to prevent the actor from running endlessly on massive marketplaces (default is 1000).
3. Click Start!

## How much does it cost?

This actor uses a **Pay-Per-Event (PPE)** pricing model. You only pay for the exact number of products extracted!
- **$0.50 per 1,000 products extracted.**

## Output Example

When a product is extracted, the actor pushes this data to your dataset:

```json
{
  "storeUrl": "https://colourpop.com",
  "productTitle": "Gone Matte Eyeshadow Palette",
  "productUrl": "https://colourpop.com/products/gone-matte-eyeshadow-palette",
  "vendor": "ColourPop",
  "productType": "Eyeshadow",
  "tags": ["Cruelty Free", "Matte", "Vegan"],
  "variants": [
    {
      "title": "Default Title",
      "price": "35.00",
      "compareAtPrice": "40.00",
      "sku": "CP-GONE-MATTE",
      "available": true
    }
  ],
  "scrapedAt": "2023-10-25T15:00:00.000Z"
}
```
