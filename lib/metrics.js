import { Counter, Trend } from 'k6/metrics';

export const businessErrors = new Counter('business_errors');
export const registrationDuration = new Trend('registration_duration', true);
export const orderDuration = new Trend('order_duration', true);
export const slowEndpointDuration = new Trend('slow_endpoint_duration', true);
