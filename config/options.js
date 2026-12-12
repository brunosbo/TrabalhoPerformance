import { ENV } from './env.js';
import { sloThresholds } from './thresholds.js';

export const options = {
  fechado: {
    scenarios: {
      carga_fechada: {
        executor: 'constant-vus',
        vus: ENV.closedVus,
        duration: ENV.closedDuration,
        gracefulStop: '5s',
      },
    },
    thresholds: sloThresholds,
  },
  aberto: {
    scenarios: {
      carga_aberta: {
        executor: 'constant-arrival-rate',
        rate: ENV.openRate,
        timeUnit: '1s',
        duration: ENV.openDuration,
        preAllocatedVUs: Math.max(1, Math.ceil(ENV.openRate * 0.5)),
        maxVUs: Math.max(ENV.openRate * 2, 20),
      },
    },
    thresholds: sloThresholds,
  },
  cadastro: {
    scenarios: {
      cadastro_ramp: {
        executor: 'ramping-vus',
        startVUs: 0,
        stages: [
          { duration: '10s', target: 5 },
          { duration: '20s', target: 10 },
          { duration: '10s', target: 0 },
        ],
        gracefulRampDown: '5s',
      },
    },
    thresholds: sloThresholds,
  },
  bonus: {
    scenarios: {
      bonus_per_endpoint: {
        executor: 'constant-vus',
        vus: 5,
        duration: '30s',
      },
    },
    thresholds: {
      http_req_failed: ['rate<0.20'],
      http_req_duration: ['p(95)<400'],
      checks: ['rate>0.80'],
    },
  },
};
