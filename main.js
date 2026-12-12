import { check } from 'k6';
import { ENV } from './config/env.js';
import { options as scenarioOptions } from './config/options.js';
import { request } from './lib/http.js';
import { cadastroScenario } from './scenarios/cadastro.js';
import { fechadoScenario } from './scenarios/fechado.js';
import { abertoScenario } from './scenarios/aberto.js';
import { bonusScenario } from './scenarios/bonus.js';

export const options = scenarioOptions[ENV.scenario] || scenarioOptions.fechado;

export function setup() {
  const login = request('POST', '/auth/login', {
    email: ENV.adminEmail,
    password: ENV.adminPassword,
  });

  check(login, {
    'setup autenticou administrador': (r) => r.status === 200,
  });

  if (login.status !== 200) {
    throw new Error('Falha no setup: não foi possível obter o token JWT da API');
  }

  return { token: login.json('token') };
}

export default function (data) {
  if (ENV.scenario === 'cadastro') cadastroScenario();
  else if (ENV.scenario === 'aberto') abertoScenario(data);
  else if (ENV.scenario === 'bonus') bonusScenario();
  else fechadoScenario(data);
}
