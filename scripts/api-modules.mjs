// The folders under /docs/api/, in sidebar order, and the operations that go in each one: those
// with the folder's `tag` and, when `path` is set, a path under it. An operation that fits no
// folder fails the sync, so new modules are not published by accident.
const finance = (dir, label) => ({ dir, label, tag: 'Finance', path: `/finance/${dir}` });

export const MODULES = [
  { dir: 'auth', label: 'Authentication', tag: 'Auth' },
  { dir: 'merchant', label: 'Merchant', tag: 'Merchant Info' },
  {
    dir: 'catalogue',
    label: 'Catalogue',
    folders: [
      { dir: 'products', label: 'Products', tag: 'Products' },
      { dir: 'prices', label: 'Prices', tag: 'Prices' },
      { dir: 'categories', label: 'Categories', tag: 'Categories' },
      { dir: 'category-mappings', label: 'Category mappings', tag: 'Category Mappings' },
      { dir: 'channel-categories', label: 'Channel categories', tag: 'Channel Categories' },
      { dir: 'promotions', label: 'Promotions', tag: 'Promotions' },
    ],
  },
  {
    dir: 'wms',
    label: 'WMS',
    folders: [
      { dir: 'locations', label: 'Locations', tag: 'WMS Locations' },
      { dir: 'orders', label: 'Orders', tag: 'WMS Orders' },
      { dir: 'picking', label: 'Picking', tag: 'WMS Picking' },
      { dir: 'packing', label: 'Packing', tag: 'WMS Packing' },
      { dir: 'shipments', label: 'Shipments', tag: 'WMS Shipments' },
      { dir: 'inbound', label: 'Inbound', tag: 'WMS Inbound' },
      { dir: 'putaway', label: 'Putaway', tag: 'WMS Putaway' },
      { dir: 'outbound', label: 'Outbound', tag: 'WMS Outbound' },
    ],
  },
  {
    dir: 'finance',
    label: 'Finance',
    folders: [
      finance('invoices', 'Invoices'),
      finance('sales-returns', 'Sales returns'),
      finance('bills', 'Bills'),
      finance('purchase-returns', 'Purchase returns'),
      finance('customer-payments', 'Customer payments'),
      finance('supplier-payments', 'Supplier payments'),
      finance('cash-bank-transactions', 'Cash and bank transactions'),
      finance('customer-contacts', 'Customer contacts'),
      finance('supplier-contacts', 'Supplier contacts'),
      finance('sales-orders', 'Sales orders'),
      finance('purchase-orders', 'Purchase orders'),
      finance('assets', 'Assets'),
      finance('accounts', 'Accounts'),
      finance('taxes', 'Taxes'),
      finance('journals', 'Journals'),
    ],
  },
  { dir: 'reference', label: 'Reference', tag: 'Reference' },
];
