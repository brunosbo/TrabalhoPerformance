import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';
import { authenticatedRequest, request } from '../lib/http.js';
import { parseCsv, sleepSeconds } from '../lib/helpers.js';
import { businessErrors } from '../lib/metrics.js';

const products = new SharedArray('open-products', () =>
  parseCsv(open('../data/products.csv'))
);

export function abertoScenario(data) {
  const product = products[(__VU + __ITER) % products.length];

  const list = request('GET', `/products/${product.productId}`);
  const search = request('GET', '/search/products?q=Notebook&page=1&limit=10');

  const ok = check(list, {
    'modelo aberto consultou produto': (r) => r.status === 200,
  }) && check(search, {
    'modelo aberto executou busca': (r) => r.status === 200,
  });

  if (!ok) businessErrors.add(1);
  sleep(sleepSeconds(0.5, 0.5));
}
