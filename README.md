# Testes de Performance — E-commerce Performance Lab com K6

Projeto de testes de carga para a API E-commerce Performance Lab, localizada em `http://localhost:3000`. Os testes foram escritos em JavaScript para K6 e mantêm o SLO de latência em `http_req_duration` p(95) abaixo de 400 ms.

## Estrutura

```text
config/       opções, variáveis de ambiente e thresholds
lib/          HTTP, métricas e helpers reutilizáveis
scenarios/    cenários modularizados
 data/        massa externa em CSV
main.js       setup, escolha do cenário e execução principal
```

## Conceitos implementados

| Conceito | Implementação no projeto |
|---|---|
| Ramp-up e ramp-down (stages) | `config/options.js`, executor `ramping-vus` do cenário `cadastro`: sobe de 0 para 5 VUs, depois para 10 VUs e desce para 0. |
| Think time (sleep) | `sleep()` em `scenarios/cadastro.js`, `fechado.js`, `aberto.js` e `bonus.js`; os intervalos podem usar variação aleatória por meio de `lib/helpers.js`. |
| Checks | Objetos `check()` nos cenários verificam códigos HTTP e dados da resposta, por exemplo cadastro 201, consulta 200 e pedido 201. |
| Thresholds | `config/thresholds.js` define falha HTTP menor que 1%, p(95) menor que 400 ms e checks acima de 99% para os cenários principais. |
| Dados únicos | `lib/helpers.js`, função `uniqueId()`, combina VU, iteração e timestamp; `scenarios/cadastro.js` cria `usuario-<unique>@performance.local`, evitando cadastro repetido. |
| Reuso de dados de outra request | `main.js` executa login no `setup()` e devolve `{ token }`; o token JWT é recebido pelas funções dos cenários fechados e enviado pelo header `Authorization` em `lib/http.js`. |
| Variáveis de ambiente | `config/env.js` lê `BASE_URL`, `SCENARIO`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `CLOSED_VUS`, `CLOSED_DURATION`, `OPEN_RATE` e `OPEN_DURATION`. |
| Shared Array / Data Driven Test | `data/products.csv` é lido com `open()` e armazenado em `SharedArray` em `scenarios/fechado.js` e `scenarios/aberto.js`. `parseCsv()` está em `lib/helpers.js`. |
| Função setup | `setup()` em `main.js` autentica o usuário administrador uma vez por execução e entrega o token aos VUs. |
| Métricas customizadas | `lib/metrics.js` cria contadores e tendências para erros de negócio, duração de cadastro, duração de pedido e duração de endpoints candidatos a lentidão. |
| Modelo fechado | `carga_fechada` em `config/options.js` usa `constant-vus`; `CLOSED_VUS` define a quantidade fixa de usuários virtuais. |
| Modelo aberto | `carga_aberta` em `config/options.js` usa `constant-arrival-rate`; `OPEN_RATE` define as iterações por segundo independentemente dos VUs disponíveis. |
| Modularização | Configuração em `config/`, chamadas em `lib/`, cenários em `scenarios/` e orquestração em `main.js`. |

## Pré-requisitos

1. Instale o K6.
2. Execute a API em outro terminal:

```bash
npm install
npm start
```

A API deverá responder em `http://localhost:3000/status`.

## Execução

Executar o modelo fechado, com 10 VUs por 30 segundos:

```bash
k6 run -e SCENARIO=fechado -e CLOSED_VUS=10 -e CLOSED_DURATION=30s main.js
```

Executar o modelo aberto, com 20 requisições por segundo:

```bash
k6 run -e SCENARIO=aberto -e OPEN_RATE=20 -e OPEN_DURATION=30s main.js
```

Executar cadastro com ramp-up/ramp-down:

```bash
k6 run -e SCENARIO=cadastro main.js
```

Também é possível usar os scripts npm:

```bash
npm run test:fechado
npm run test:aberto
npm run test:cadastro
npm run test:bonus
```

A URL padrão pode ser alterada sem modificar o código:

```bash
k6 run -e BASE_URL=http://localhost:3000 -e SCENARIO=fechado main.js
```

## SLO

Os cenários principais exigem:

- `http_req_duration` p(95) menor que 400 ms;
- taxa de falhas HTTP menor que 1%;
- taxa de checks superior a 99%;
- menos de 10 erros de negócio no contador customizado `business_errors`.

## Bônus: localizar endpoints lentos ou erráticos

A API aplica perfis conhecidos de comportamento na documentação/fontes da aplicação. Os candidatos recomendados são:

1. `GET /search/products?q=Notebook&page=1&limit=100` — perfil `abrupt-latency`.
2. `GET /products?page=1&limit=100` — perfil `gradual-latency`.
3. `POST /orders` — perfil `abrupt-errors`.
4. `GET /orders` — perfil `gradual-errors`.

Use o cenário de bônus:

```bash
k6 run -e SCENARIO=bonus main.js
```

O cenário alterna entre os endpoints `/products` e `/search/products`, mede a latência em `slow_endpoint_duration` e verifica 400 ms como limite. Para confirmar pelo menos dois endpoints, faça uma execução curta de cada candidato com carga constante e compare:

- p(95) de latência;
- taxa de respostas HTTP de erro;
- resultado dos checks;
- variação de duração ao longo do tempo;
- erros de validação mostrados nos checks.

Considere o endpoint como bônus quando apresentar p(95) maior que 400 ms ou taxa relevante de respostas inesperadas durante a execução. Nos cenários oficiais de bônus, uma taxa HTTP de erro menor que 20% e checks acima de 80% são usados como limiar investigativo, não como substituição do SLO principal.

## Instalação e correção do comando no Windows

Instale o K6 pelo winget:

```powershell
winget install --id GrafanaLabs.k6 --exact
```

Se o Windows ainda não reconhecer `k6`, feche todos os terminais e abra o VS Code novamente. Em caso de persistência, execute no PowerShell:

```powershell
Copy-Item 'C:\Program Files\k6\k6.exe' "$env:LOCALAPPDATA\Microsoft\WindowsApps\k6.exe" -Force
k6 version
```

A última alternativa permite executar `k6` diretamente no Prompt de Comando e no PowerShell sem depender do caminho completo.
