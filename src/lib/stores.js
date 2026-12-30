import { AFFILIATE } from '../config.js';

const awin = (merchant, url) => (AFFILIATE.awinPublisherId && merchant
  ? `https://www.awin1.com/cread.php?awinmid=${merchant}&awinaffid=${AFFILIATE.awinPublisherId}&ued=${encodeURIComponent(url)}` : url);

export const affiliateActive = !!(AFFILIATE.amazonTag || (AFFILIATE.awinPublisherId
  && (AFFILIATE.zooplusMerchantId || AFFILIATE.arcaplanetMerchantId || AFFILIATE.bauzaarMerchantId)));

export function storeLinks(product) {
  const brand = product.brand === 'Marca non indicata' ? '' : product.brand;
  const words = product.name.replace(/[^\p{L}\p{N}&' ]/gu, ' ').split(/\s+/)
    .filter(w => w.length > 1 && !brand.toLowerCase().split(' ').includes(w.toLowerCase())).slice(0, 5);
  const q = encodeURIComponent(`${brand} ${words.join(' ')}`.trim());
  return [
    { store: 'Amazon', url: `https://www.amazon.it/s?k=${q}${AFFILIATE.amazonTag ? `&tag=${encodeURIComponent(AFFILIATE.amazonTag)}` : ''}` },
    { store: 'Zooplus', url: awin(AFFILIATE.zooplusMerchantId, `https://www.zooplus.it/search/results?q=${q}`) },
    { store: 'Arcaplanet', url: awin(AFFILIATE.arcaplanetMerchantId, `https://www.arcaplanet.it/search?q=${q}`) },
    { store: 'Bauzaar', url: awin(AFFILIATE.bauzaarMerchantId, `https://www.bauzaar.it/catalogsearch/result/?q=${q}`) },
  ];
}
