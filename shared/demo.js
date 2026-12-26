import {prefix} from './orders.js';
import {inspectionItems,packages,policies,quote} from './pricing.mjs';
import {businessCategories,classifyProduct} from './catalog.mjs';

export function readDemo(key, fallback) {
  const value=localStorage.getItem(prefix+'phase1:'+key);
  return value===null?structuredClone(fallback):JSON.parse(value);
}
export function saveDemo(key, value) {
  localStorage.setItem(prefix+'phase1:'+key,JSON.stringify(value));
  window.dispatchEvent(new Event('sgs-demo-change'));
}
export function onDemoChange(listener) {
  window.addEventListener('storage',listener);
  window.addEventListener('sgs-demo-change',listener);
  return ()=>{window.removeEventListener('storage',listener);window.removeEventListener('sgs-demo-change',listener)};
}
export function productOffer(id) {
  const rows=JSON.parse(localStorage.getItem(prefix+'cms_product')||'[]');
  const categories=JSON.parse(localStorage.getItem(prefix+'cms_category')||'[]');
  const product=rows.find(row=>String(row.id)===String(id));
  if (!product) return undefined;
  if (product.status!=='0'&&product.status!=='published') throw Error('商品已下架，请重新选择');
  return classifyProduct(product,[...categories,...businessCategories]);
}
export function priceQuote(input) {
  if(input.productId){
    const product=productOffer(input.productId);
    if(product && (product.businessType!==input.businessType || (input.packageId && !product.packages?.some(p=>p.standardId===input.packageId&&p.status==='0')) ||
      (!input.packageId&&product.inspectionIds?.length&&input.itemIds?.some(id=>!product.inspectionIds.includes(id))))) throw Error('商品配置已变化，请重新选择检测项目或套餐');
  }
  return quote(input,readDemo('policyVisibility',{}));
}
export {inspectionItems,packages,policies};

