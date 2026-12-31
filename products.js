// The whole catalogue. Prices are numbers, not text: GA4 needs numbers.
// price     = what the customer pays now
// listPrice = the price before a sale (only on sale items)
// stock     = how many can be bought
var CURRENCY = 'HKD';
var BRAND = 'Fake Leaf';

// Promo codes: 0.10 means 10% off every item.
var COUPONS = { TEA10: 0.10 };

var CATEGORIES = {
  tea: 'Tea',
  teaware: 'Teaware'
};

var PRODUCTS = [
  { id: 'TEA-001', name: 'Jasmine Pearls', category: 'tea', price: 128, stock: 20, color: '#e8b93c', text: 'Hand-rolled green tea scented with jasmine.' },
  { id: 'TEA-002', name: 'Smoky Black', category: 'tea', price: 78, listPrice: 98, stock: 20, color: '#b8402a', text: 'A strong black tea dried over pine smoke.' },
  { id: 'TEA-003', name: 'Aged Pu-erh', category: 'tea', price: 268, stock: 0, color: '#5b3a5e', text: 'Dark, earthy and smooth. Good after dim sum.' },
  { id: 'TEA-004', name: 'Iron Oolong', category: 'tea', price: 158, stock: 20, color: '#2f7d6b', text: 'Lightly roasted oolong with a floral finish.' },
  { id: 'WARE-001', name: 'Glass Teapot', category: 'teaware', price: 320, stock: 20, color: '#4a8fc2', text: 'Heatproof glass, 600 ml, with a removable strainer.' },
  { id: 'WARE-002', name: 'Tasting Cup Pair', category: 'teaware', price: 88, stock: 2, color: '#d9738a', text: 'Two small porcelain cups, 60 ml each.' }
];
