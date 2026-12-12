export const ENV = {
  baseUrl: __ENV.BASE_URL || 'http://localhost:3000',
  adminEmail: __ENV.ADMIN_EMAIL || 'admin@ecommerce.local',
  adminPassword: __ENV.ADMIN_PASSWORD || '123456',
  scenario: __ENV.SCENARIO || 'fechado',
  closedVus: Number(__ENV.CLOSED_VUS || 10),
  closedDuration: __ENV.CLOSED_DURATION || '30s',
  openRate: Number(__ENV.OPEN_RATE || 20),
  openDuration: __ENV.OPEN_DURATION || '30s',
};
