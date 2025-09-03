import type { Product } from '../types';
import { products as mockProducts } from '../data/products';

const SHOPIFY_STORE_DOMAIN = process.env.SHOPIFY_STORE_DOMAIN;
const SHOPIFY_STOREFRONT_ACCESS_TOKEN = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

export interface CatalogResult {
    products: Product[];
    message: string;
}

const productsQuery = `
  query getProducts {
    products(first: 20) {
      edges {
        node {
          id
          title
          descriptionHtml
          productType
          featuredImage {
            url
          }
          variants(first: 10) {
            edges {
              node {
                title
              }
            }
          }
          priceRange {
            minVariantPrice {
              amount
            }
          }
        }
      }
    }
  }
`;

function stripHtml(html: string): string {
    if (typeof window === 'undefined') return html;
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || "";
}

async function fetchFromShopify(): Promise<Product[]> {
    const SHOPIFY_API_URL = `https://${SHOPIFY_STORE_DOMAIN}/api/2024-04/graphql.json`;
    
    const response = await fetch(SHOPIFY_API_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-Shopify-Storefront-Access-Token': SHOPIFY_STOREFRONT_ACCESS_TOKEN!,
        },
        body: JSON.stringify({ query: productsQuery }),
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`Shopify API request failed: ${response.statusText}. Body: ${errorBody}`);
    }

    const json = await response.json();
    if (json.errors) {
        throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
    }
    const shopifyProducts = json.data.products.edges;

    return shopifyProducts.map((edge: any): Product => {
        const productNode = edge.node;
        return {
            id: productNode.id,
            name: productNode.title,
            category: productNode.productType || 'Uncategorized',
            price: parseFloat(productNode.priceRange.minVariantPrice.amount),
            description: stripHtml(productNode.descriptionHtml),
            image: productNode.featuredImage?.url || 'https://placehold.co/400x400?text=No+Image',
            sizes: productNode.variants.edges.map((variantEdge: any) => variantEdge.node.title),
        };
    });
}


export async function loadProductCatalog(): Promise<CatalogResult> {
    if (SHOPIFY_STORE_DOMAIN && SHOPIFY_STOREFRONT_ACCESS_TOKEN) {
        try {
            const products = await fetchFromShopify();
            return {
                products,
                message: "Hello! I'm Chic Bot, your personal shopping assistant. I'm connected to the boutique and ready to help. How can I help you find the perfect outfit today?"
            };
        } catch (error) {
            console.error("Shopify API error, falling back to mock data:", error);
            return {
                products: mockProducts,
                message: "Hello! I'm having a little trouble connecting to our live boutique right now, but you can still browse our sample collection. How can I help you?"
            };
        }
    } else {
        console.warn("Shopify environment variables not set. Using mock data.");
        return {
            products: mockProducts,
            message: "Welcome to Chic Bot! You're currently browsing our sample collection. Ask me about our products! To connect to a real store, configure your Shopify credentials."
        };
    }
}
