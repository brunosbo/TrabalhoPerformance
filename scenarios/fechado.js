import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { authenticatedRequest } from '../lib/http.js';
import { parseCsv, sleepSeconds } from '../lib/helpers.js';
import { businessErrors } from '../lib/metrics.js';

const products = new SharedArray('products-data', () =>
  parseCsv(open('../data/products.csv'))
);

export function fechadoScenario(data) {
  const token = data.token;
  const product = products[(__VU + __ITER) % products.length];

  authenticatedRequest('DELETE', '/cart', token);

  const cart = authenticatedRequest('POST', '/cart/items', token, {
    productId: Number(product.productId),
    quantity: Number(product.quantity),
  });
  const cartOk = check(cart, {
    'fechado adicionou item': (r) => r.status === 201,
  });
  if (!cartOk) businessErrors.add(1);

  if (cartOk) {
    const cartContent = authenticatedRequest('GET', '/cart', token);
    check(cartContent, {
      'fechado consultou carrinho': (r) => r.status === 200,
    });
  }

  authenticatedRequest('DELETE', '/cart', token);
  sleep(sleepSeconds(1, 0.5));
}
