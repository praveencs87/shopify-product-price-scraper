import { armKillSwitch, disarmKillSwitch } from './utils/timeoutManager.js';
import { Actor } from 'apify';
import { BasicCrawler, log } from 'crawlee';
import { gotScraping } from 'got-scraping';

await Actor.init();

try {
    const input = await Actor.getInput();
    if (!input || !input.storeUrls || input.storeUrls.length === 0) {
        throw new Error('storeUrls input is required!');
    }

    const { storeUrls, maxProductsPerStore = 1000 } = input;

    // Normalize URLs to strip paths and guarantee we hit the base domain
    const normalizedStores = storeUrls.map(u => {
        let urlStr = u.url || u;
        try {
            const parsed = new URL(urlStr);
            return `${parsed.protocol}//${parsed.host}`;
        } catch (e) {
            return urlStr;
        }
    });

    let totalProductsExtracted = 0;

    const crawler = new BasicCrawler({
        maxConcurrency: 10,
        
        async requestHandler({ request, log }) {
            const storeUrl = request.url;
            const domain = new URL(storeUrl).hostname;
            
            log.info(`Starting extraction for store: ${storeUrl}`);
            
            let page = 1;
            let productsExtractedForStore = 0;
            let hasMoreProducts = true;

            while (hasMoreProducts && productsExtractedForStore < maxProductsPerStore) {
                const jsonEndpoint = `${storeUrl}/products.json?limit=250&page=${page}`;
                
                let response;
                try {
                    response = await gotScraping({
                        url: jsonEndpoint,
                        responseType: 'json',
                        timeout: { request: 15000 },
                        retry: { limit: 2 }
                    });
                } catch (e) {
                    log.error(`Failed to fetch JSON from ${jsonEndpoint}: ${e.message}`);
                    break;
                }

                if (!response || !response.body || !response.body.products || response.body.products.length === 0) {
                    log.info(`No more products found on page ${page} for ${storeUrl}`);
                    hasMoreProducts = false;
                    break;
                }

                const products = response.body.products;
                
                for (const product of products) {
                    if (productsExtractedForStore >= maxProductsPerStore) break;

                    const parsedVariants = product.variants ? product.variants.map(v => ({
                        title: v.title,
                        price: v.price,
                        compareAtPrice: v.compare_at_price,
                        sku: v.sku,
                        available: v.available,
                        id: v.id
                    })) : [];

                    const output = {
                        storeUrl,
                        productTitle: product.title,
                        productUrl: `${storeUrl}/products/${product.handle}`,
                        vendor: product.vendor,
                        productType: product.product_type,
                        tags: product.tags,
                        variants: parsedVariants,
                        scrapedAt: new Date().toISOString()
                    };

                    await Actor.pushData(output);
                    
                    productsExtractedForStore++;
                    totalProductsExtracted++;
                    
                    // PPE Monetization
                    await Actor.charge({ eventName: 'product-extracted', count: 1 });
                }

                log.info(`✅ Extracted ${products.length} products from page ${page} on ${storeUrl} (Total for store: ${productsExtractedForStore})`);
                page++;
            }
        },
        
        async failedRequestHandler({ request, log }) {
            log.error(`Store ${request.url} failed too many times.`);
        },
    });

    log.info(`Starting Shopify crawler for ${normalizedStores.length} stores...`);
    
    const initialRequests = normalizedStores.map(url => ({ url }));
    await crawler.addRequests(initialRequests);
    armKillSwitch(crawler);
    await crawler.run();
    disarmKillSwitch();

    log.info(`🎉 Finished! Extracted a total of ${totalProductsExtracted} products.`);
} catch (error) {
    log.error('Actor failed:', error);
    throw error;
}

await Actor.exit();
