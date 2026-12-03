// How spec tags map to folders under docs/api/. A module without `flat` is split into
// sub-modules by `sub`, or by the first path segment when `sub` is not set
// (/stores/{id} goes to stores). With `prefix`, the segment after the prefix
// is used (/finance/bills/{id} goes to bills). Several tags can share one module.
// Set `publish: false` to keep a module out of the public reference.
export const MODULES = {
  Auth: { dir: 'auth', label: 'Authentication', position: 1, flat: true },
  'Merchant Info': { dir: 'merchant', label: 'Merchant', position: 2, flat: true },
  Products: { dir: 'catalogue', label: 'Catalogue', position: 3, sub: 'products' },
  Prices: { dir: 'catalogue', label: 'Catalogue', position: 3, sub: 'prices' },
  Categories: { dir: 'catalogue', label: 'Catalogue', position: 3, sub: 'categories' },
  'Category Mappings': { dir: 'catalogue', label: 'Catalogue', position: 3, sub: 'category-mappings' },
  'Channel Categories': { dir: 'catalogue', label: 'Catalogue', position: 3, sub: 'channel-categories' },
  Promotions: { dir: 'catalogue', label: 'Catalogue', position: 3, sub: 'promotions' },
  'WMS Locations': { dir: 'wms', label: 'WMS', position: 4, sub: 'locations' },
  'WMS Orders': { dir: 'wms', label: 'WMS', position: 4, sub: 'orders' },
  'WMS Picking': { dir: 'wms', label: 'WMS', position: 4, sub: 'picking' },
  'WMS Packing': { dir: 'wms', label: 'WMS', position: 4, sub: 'packing' },
  'WMS Shipments': { dir: 'wms', label: 'WMS', position: 4, sub: 'shipments' },
  'WMS Inbound': { dir: 'wms', label: 'WMS', position: 4, sub: 'inbound' },
  'WMS Putaway': { dir: 'wms', label: 'WMS', position: 4, sub: 'putaway' },
  'WMS Outbound': { dir: 'wms', label: 'WMS', position: 4, sub: 'outbound' },
  Finance: { dir: 'finance', label: 'Finance', position: 5, prefix: '/finance' },
  Reference: { dir: 'reference', label: 'Reference', position: 6, flat: true },
  Orders: { dir: 'orders', label: 'Orders', position: 7, flat: true, publish: false },
};

// Optional sub-module labels and order. Unlisted segments get a label from their name.
export const SUBMODULES = {
  products: { label: 'Products', position: 1 },
  prices: { label: 'Prices', position: 2 },
  categories: { label: 'Categories', position: 3 },
  'category-mappings': { label: 'Category mappings', position: 4 },
  'channel-categories': { label: 'Channel categories', position: 5 },
  promotions: { label: 'Promotions', position: 6 },
  locations: { label: 'Locations', position: 1 },
  orders: { label: 'Orders', position: 2 },
  picking: { label: 'Picking', position: 3 },
  packing: { label: 'Packing', position: 4 },
  shipments: { label: 'Shipments', position: 5 },
  inbound: { label: 'Inbound', position: 6 },
  putaway: { label: 'Putaway', position: 7 },
  outbound: { label: 'Outbound', position: 8 },
  invoices: { label: 'Invoices', position: 1 },
  'sales-returns': { label: 'Sales returns', position: 2 },
  bills: { label: 'Bills', position: 3 },
  'purchase-returns': { label: 'Purchase returns', position: 4 },
  'customer-payments': { label: 'Customer payments', position: 5 },
  'supplier-payments': { label: 'Supplier payments', position: 6 },
  'cash-bank-transactions': { label: 'Cash and bank transactions', position: 7 },
  'customer-contacts': { label: 'Customer contacts', position: 8 },
  'supplier-contacts': { label: 'Supplier contacts', position: 9 },
  'sales-orders': { label: 'Sales orders', position: 10 },
  'purchase-orders': { label: 'Purchase orders', position: 11 },
  assets: { label: 'Assets', position: 12 },
  accounts: { label: 'Accounts', position: 13 },
  taxes: { label: 'Taxes', position: 14 },
  journals: { label: 'Journals', position: 15 },
};

export const subLabel = (seg) =>
  SUBMODULES[seg]?.label ?? seg.charAt(0).toUpperCase() + seg.slice(1).replace(/-/g, ' ');
