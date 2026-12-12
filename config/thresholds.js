export const sloThresholds = {
  http_req_failed: ['rate<0.01'],
  http_req_duration: ['p(95)<400'],
  checks: ['rate>0.99'],
  business_errors: ['count<10'],
};
