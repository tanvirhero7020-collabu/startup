import {useEffect} from 'react';
import {CATEGORIES, FAQS} from '../data/catalog';
import {CategoryId, Product, StoreSettings} from '../types/store';

interface SeoHeadProps {
  settings: StoreSettings;
  selectedCategory: CategoryId;
  activeProduct: Product | null;
  productsCount: number;
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

function truncateText(text: string, maxLen: number): string {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trimEnd()}…`;
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  settings,
  selectedCategory,
  activeProduct,
}) => {
  useEffect(() => {
    const shopName = settings.shopName || 'startup';
    const origin =
      typeof window !== 'undefined' ? window.location.origin : '';
    const pathname =
      typeof window !== 'undefined' ? window.location.pathname : '/';
    const baseUrl = `${origin}${pathname}`;

    const categoryMeta =
      selectedCategory !== 'all'
        ? CATEGORIES.find((c) => c.id === selectedCategory)
        : undefined;

    let title = `${shopName} – Online Store in Bangladesh for Everyday Deals`;
    let description = `Shop authentic fashion, beauty, electronics, watches, toys, sports, groceries, and home essentials at ${shopName} with fast delivery and cash on delivery.`;
    let canonicalUrl = baseUrl;
    let ogType = 'website';
    let ogImage = `${origin}/src/assets/images/banner_fashion_deals_clean.jpg`;

    if (activeProduct) {
      title = truncateText(`${activeProduct.name} | ${shopName}`, 60);
      description = truncateText(
        `${activeProduct.description || activeProduct.name} Buy online at ${shopName} for ৳${activeProduct.price.toLocaleString()} with fast delivery & Cash on Delivery.`,
        158,
      );
      canonicalUrl = `${baseUrl}?product=${encodeURIComponent(activeProduct.id)}`;
      ogType = 'product';
      if (activeProduct.imageSrc && !activeProduct.imageSrc.startsWith('data:')) {
        ogImage = activeProduct.imageSrc.startsWith('http')
          ? activeProduct.imageSrc
          : `${origin}${activeProduct.imageSrc.startsWith('/') ? '' : '/'}${activeProduct.imageSrc}`;
      }
    } else if (categoryMeta) {
      title = truncateText(`${categoryMeta.label} Online | ${shopName}`, 60);
      description = truncateText(
        `Explore authentic ${categoryMeta.label} at ${shopName}. Great prices, fast courier delivery inside & outside Dhaka, and easy Cash on Delivery.`,
        158,
      );
    }

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:site_name', shopName);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:image', ogImage);
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', ogImage);
    setCanonical(canonicalUrl);

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'OnlineStore',
        name: shopName,
        url: baseUrl,
        telephone: settings.supportPhone,
        description,
        currenciesAccepted: 'BDT',
        paymentAccepted: 'Cash on Delivery, bKash, Nagad, Card',
        areaServed: 'BD',
      },
      {
        '@type': 'WebSite',
        name: shopName,
        url: baseUrl,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${baseUrl}?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
    ];

    if (activeProduct) {
      const productSchema: Record<string, unknown> = {
        '@type': 'Product',
        name: activeProduct.name,
        sku: activeProduct.sku,
        brand: {
          '@type': 'Brand',
          name: activeProduct.brand || shopName,
        },
        category: activeProduct.categoryLabel,
        description: activeProduct.description || activeProduct.name,
        image: ogImage,
        offers: {
          '@type': 'Offer',
          url: canonicalUrl,
          priceCurrency: 'BDT',
          price: activeProduct.price,
          availability:
            activeProduct.stockCount > 0
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
        },
      };
      if (activeProduct.reviewCount > 0 && activeProduct.rating > 0) {
        productSchema.aggregateRating = {
          '@type': 'AggregateRating',
          ratingValue: activeProduct.rating,
          reviewCount: activeProduct.reviewCount,
        };
      }
      graph.push(productSchema);
    } else if (!categoryMeta) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: FAQS.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      });
    }

    let script = document.getElementById('seo-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'seo-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [
    settings.shopName,
    settings.supportPhone,
    selectedCategory,
    activeProduct,
  ]);

  return null;
};
