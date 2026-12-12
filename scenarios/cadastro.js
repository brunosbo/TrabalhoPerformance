import { check, sleep } from 'k6';
import { request } from '../lib/http.js';
import { registrationDuration, businessErrors } from '../lib/metrics.js';
import { uniqueId, sleepSeconds } from '../lib/helpers.js';

export function cadastroScenario() {
  const id = uniqueId();
  const payload = {
    name: `Usuário ${id}`,
    email: `usuario-${id}@performance.local`,
    password: 'Senha123!',
  };

  const register = request('POST', '/auth/register', payload);
  registrationDuration.add(register.timings.duration);

  const ok = check(register, {
    'cadastro retorna 201': (r) => r.status === 201,
    'cadastro devolve usuário': (r) => r.json('user.id') !== undefined,
  });

  if (!ok) businessErrors.add(1);
  sleep(sleepSeconds(1, 1));
}
