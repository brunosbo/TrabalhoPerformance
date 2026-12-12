import { check, sleep } from 'k6';
import { request } from '../lib/http.js';
import { slowEndpointDuration } from '../lib/metrics.js';

export function bonusScenario() {
  const candidates = ['/products?page=1&limit=100', '/search/products?q=Notebook&page=1&limit=100'];
  const path = candidates[(__ITER + __VU) % candidates.length];
  const response = request('GET', path);

  slowEndpointDuration.add(response.timings.duration);
  check(response, {
    'bônus: resposta HTTP esperada': (r) => r.status >= 200 && r.status < 400,
    'bônus: resposta abaixo de 400 ms': (r) => r.timings.duration < 400,
  });

  sleep(0.5);
}
