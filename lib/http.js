import http from 'k6/http';
import { ENV } from '../config/env.js';

export function request(method, path, body, params = {}) {
  const headers = { 'Content-Type': 'application/json', ...(params.headers || {}) };
  return http.request(method, `${ENV.baseUrl}${path}`, body ? JSON.stringify(body) : null, {
    ...params,
    headers,
    tags: { name: path, ...(params.tags || {}) },
  });
}

export function authenticatedRequest(method, path, token, body, params = {}) {
  return request(method, path, body, {
    ...params,
    headers: { Authorization: `Bearer ${token}`, ...(params.headers || {}) },
  });
}
