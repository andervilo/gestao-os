# Backlog — Sistema de Gestão de Oficina Mecânica (Gestão OS)

**Versão:** 1.0  
**Data:** 2026-03-01

---

## Convenções

- **Épico** → grupo de funcionalidades relacionadas
- **HU** → História de Usuário
- **Prioridade:** P1 (crítico/MVP) | P2 (importante) | P3 (desejável)
- **Estimativa:** pontos de esforço relativo (Fibonacci)

---

## ÉPICO 1 — Fundação do Projeto (Setup)

### HU-001 — Configurar projeto Spring Boot
**Como** desenvolvedor,  
**quero** um projeto Spring Boot 3 configurado com todas as dependências do PRD,  
**para que** possa iniciar o desenvolvimento com a estrutura correta.

**Critérios de Aceitação:**
- [ ] `pom.xml` com Spring Boot 3, Security, Data JPA, PostgreSQL, Flyway, MapStruct, Lombok, Springdoc OpenAPI, iText7, Apache POI, JWT
- [ ] Estrutura de pacotes criada (`controller/`, `service/`, `repository/`, `model/`, `config/`, `mapper/`, `exception/`)
- [ ] `application.yml` com configurações de banco, JWT e Swagger
- [ ] Migration inicial do Flyway (`V1__create_schema.sql`) executando sem erro
- [ ] Aplicação sobe sem erros

**Prioridade:** P1 | **Estimativa:** 3

---

### HU-002 — Configurar projeto Angular
**Como** desenvolvedor,  
**quero** um projeto Angular 19+ configurado com Tailwind CSS e estrutura de pastas definida,  
**para que** o frontend tenha uma base sólida para desenvolvimento.

**Critérios de Aceitação:**
- [ ] Angular CLI 19+ com Standalone Components habilitado
- [ ] Tailwind CSS configurado e funcionando
- [ ] Estrutura de pastas criada (`core/`, `features/`, `layouts/`, `shared/`)
- [ ] Rotas principais configuradas com lazy loading
- [ ] `JwtInterceptor` e `ErrorInterceptor` criados

**Prioridade:** P1 | **Estimativa:** 3

---

### HU-003 — Configurar tratamento global de erros (backend)
**Como** desenvolvedor,  
**quero** um `GlobalExceptionHandler` centralizado,  
**para que** todos os erros da API retornem o formato padronizado definido no PRD.

**Critérios de Aceitação:**
- [ ] Classes de exceção: `ResourceNotFoundException`, `BusinessException`, `DuplicateEntryException`, `InsufficientStockException`, `InvalidStatusTransitionException`
- [ ] `GlobalExceptionHandler` com `@RestControllerAdvice`
- [ ] Resposta com `timestamp`, `status`, `error`, `message`, `path`
- [ ] Erros de validação (`@Valid`) retornam campo `fieldErrors`
- [ ] Testes manuais via Swagger confirmam formato correto

**Prioridade:** P1 | **Estimativa:** 2

---

### HU-004 — Configurar Docker e Docker Compose
**Como** desenvolvedor,  
**quero** containers Docker para backend, frontend e banco de dados,  
**para que** o ambiente seja reproduzível em qualquer máquina.

**Critérios de Aceitação:**
- [ ] `Dockerfile` multi-stage para backend (Maven build + JRE runtime)
- [ ] `Dockerfile` multi-stage para frontend (Node build + Nginx serve)
- [ ] `docker-compose.yml` com serviços: `db`, `backend`, `frontend`
- [ ] `docker compose up` sobe todos os serviços sem erro
- [ ] Swagger acessível em `http://localhost:8080/swagger-ui.html`
- [ ] Frontend acessível em `http://localhost:80`

**Prioridade:** P1 | **Estimativa:** 3

---

## ÉPICO 2 — Autenticação e Segurança

### HU-005 — Login com e-mail e senha
**Como** usuário do sistema,  
**quero** fazer login com e-mail e senha,  
**para que** possa acessar o sistema de forma segura.

**Critérios de Aceitação:**
- [ ] `POST /api/auth/login` recebe `{ email, password }` e retorna `{ token, type, userId, name, role }`
- [ ] Senha comparada com hash BCrypt
- [ ] JWT gerado com expiração de 8 horas (configurável)
- [ ] Credenciais inválidas retornam `401`
- [ ] Conta inativa retorna `403`
- [ ] Frontend armazena token no `localStorage` e redireciona ao dashboard

**Prioridade:** P1 | **Estimativa:** 5

---

### HU-006 — Controle de acesso por perfil (RBAC)
**Como** sistema,  
**quero** controlar o acesso a endpoints por perfil de usuário,  
**para que** cada perfil acesse apenas as funcionalidades permitidas.

**Critérios de Aceitação:**
- [ ] Perfis: `ADMIN`, `MANAGER`, `RECEPTIONIST`, `MECHANIC`
- [ ] Endpoints anotados com `@PreAuthorize` conforme especificação
- [ ] Tentativa de acesso sem permissão retorna `403`
- [ ] `RoleGuard` no Angular bloqueia rotas não autorizadas
- [ ] `AuthGuard` redireciona para login se não autenticado

**Prioridade:** P1 | **Estimativa:** 3

---

## ÉPICO 3 — Gerenciamento de Clientes

### HU-007 — CRUD de Clientes
**Como** recepcionista,  
**quero** cadastrar, visualizar, editar e desativar clientes,  
**para que** os dados dos clientes estejam sempre atualizados no sistema.

**Critérios de Aceitação:**
- [ ] `POST /api/customers` cria cliente com validação de todos os campos
- [ ] CPF/CNPJ validado pelo algoritmo de dígito verificador
- [ ] CPF/CNPJ duplicado retorna `409 Conflict`
- [ ] `GET /api/customers` retorna lista paginada
- [ ] `GET /api/customers/{id}` retorna cliente por ID ou `404`
- [ ] `PUT /api/customers/{id}` atualiza dados
- [ ] `PATCH /api/customers/{id}/toggle-active` ativa/desativa
- [ ] Formulário Angular com validações em tempo real
- [ ] Tabela com busca por nome, CPF/CNPJ e cidade

**Prioridade:** P1 | **Estimativa:** 8

---

### HU-008 — Histórico de OS por cliente
**Como** recepcionista,  
**quero** ver o histórico de ordens de serviço de um cliente,  
**para que** possa consultar atendimentos anteriores rapidamente.

**Critérios de Aceitação:**
- [ ] `GET /api/customers/{id}/service-orders` retorna lista paginada de OS do cliente
- [ ] Frontend exibe histórico na tela de detalhe do cliente

**Prioridade:** P2 | **Estimativa:** 3

---

## ÉPICO 4 — Gerenciamento de Veículos

### HU-009 — CRUD de Veículos
**Como** recepcionista,  
**quero** cadastrar e gerenciar veículos vinculados a clientes,  
**para que** cada veículo esteja associado ao seu proprietário.

**Critérios de Aceitação:**
- [ ] `POST /api/vehicles` cria veículo; placa validada (formato antigo e Mercosul)
- [ ] Placa duplicada retorna `409 Conflict`
- [ ] `GET /api/vehicles` retorna lista paginada com filtros (cliente, placa, marca, modelo)
- [ ] `PATCH /api/vehicles/{id}/toggle-active` ativa/desativa
- [ ] Formulário Angular com seletor de cliente e validações

**Prioridade:** P1 | **Estimativa:** 8

---

## ÉPICO 5 — Catálogo de Serviços

### HU-010 — CRUD de Serviços
**Como** gerente,  
**quero** cadastrar e manter o catálogo de serviços com preços,  
**para que** os serviços sejam padronizados nas ordens de serviço.

**Critérios de Aceitação:**
- [ ] `POST /api/services` cria serviço com código único, categoria, preço e tempo estimado
- [ ] Código duplicado retorna `409 Conflict`
- [ ] `GET /api/services` retorna lista paginada com filtros (nome, categoria, ativo)
- [ ] `PATCH /api/services/{id}/toggle-active` ativa/desativa

**Prioridade:** P1 | **Estimativa:** 5

---

## ÉPICO 6 — Controle de Peças e Estoque

### HU-011 — CRUD de Peças
**Como** gerente,  
**quero** cadastrar e gerenciar o estoque de peças,  
**para que** o controle de inventário seja preciso.

**Critérios de Aceitação:**
- [ ] `POST /api/parts` cria peça com código único, preços de custo e venda, estoque e estoque mínimo
- [ ] `GET /api/parts` retorna lista paginada com filtros (nome, código, categoria, ativo)
- [ ] `PATCH /api/parts/{id}/toggle-active` ativa/desativa

**Prioridade:** P1 | **Estimativa:** 5

---

### HU-012 — Alertas de Estoque Baixo
**Como** gerente,  
**quero** visualizar peças com estoque baixo,  
**para que** possa repor o estoque antes de faltar.

**Critérios de Aceitação:**
- [ ] `GET /api/parts/low-stock` retorna peças com `stockQuantity <= minStockLevel`
- [ ] Frontend destaca peças com estoque baixo na listagem (badge visual)
- [ ] Dashboard exibe contador de peças com estoque baixo

**Prioridade:** P1 | **Estimativa:** 2

---

## ÉPICO 7 — Ordens de Serviço (Core)

### HU-013 — Criação de Ordem de Serviço
**Como** recepcionista,  
**quero** abrir uma nova OS vinculando cliente e veículo,  
**para que** o atendimento seja rastreado desde a entrada do veículo.

**Critérios de Aceitação:**
- [ ] `POST /api/service-orders` cria OS com número único `OS-YYYYMMDD-NNNNN`
- [ ] Status inicial: `OPEN`; prioridade default: `MEDIUM`
- [ ] Campos obrigatórios: cliente, veículo, quilometragem de entrada, reclamação do cliente
- [ ] Campos opcionais: mecânico, diagnóstico, prazo estimado, observações
- [ ] Formulário Angular com seleção de cliente e veículo via busca

**Prioridade:** P1 | **Estimativa:** 8

---

### HU-014 — Ciclo de Vida (Transições de Status)
**Como** usuário autorizado,  
**quero** avançar o status de uma OS conforme as regras de negócio,  
**para que** o progresso do atendimento seja rastreado corretamente.

**Critérios de Aceitação:**
- [ ] `PATCH /api/service-orders/{id}/status` aceita `{ status, reason? }`
- [ ] Validação das transições permitidas conforme matriz definida no `spec.md`
- [ ] Transição inválida retorna `422` com mensagem descritiva
- [ ] Transição bloqueada para perfis não autorizados retorna `403`
- [ ] Frontend exibe stepper visual do status com botões de ação

**Prioridade:** P1 | **Estimativa:** 8

---

### HU-015 — Itens de Serviço na OS
**Como** mecânico,  
**quero** adicionar e gerenciar os serviços executados em uma OS,  
**para que** o trabalho realizado seja registrado com tempo e valor.

**Critérios de Aceitação:**
- [ ] `POST /api/service-orders/{id}/items` adiciona item de serviço do catálogo
- [ ] `PUT .../items/{itemId}` atualiza quantidade, preço e desconto do item
- [ ] `DELETE .../items/{itemId}` remove item
- [ ] `PATCH .../items/{itemId}/status` altera status individual do item
- [ ] `laborTotal` recalculado automaticamente após cada alteração
- [ ] Registro de `startedAt` e `completedAt` ao atualizar status

**Prioridade:** P1 | **Estimativa:** 8

---

### HU-016 — Uso de Peças na OS
**Como** mecânico,  
**quero** registrar as peças utilizadas em uma OS,  
**para que** o estoque seja atualizado automaticamente e o custo seja calculado.

**Critérios de Aceitação:**
- [ ] `POST /api/service-orders/{id}/parts` adiciona peça; verifica estoque disponível
- [ ] Estoque insuficiente retorna `422` com mensagem clara
- [ ] `stockQuantity` decrementado ao adicionar peça
- [ ] `DELETE .../parts/{usageId}` remove peça e restaura estoque
- [ ] `partsTotal` recalculado automaticamente
- [ ] Preço unitário registrado no momento do uso (não alterado por mudanças futuras no cadastro)

**Prioridade:** P1 | **Estimativa:** 8

---

### HU-017 — Cálculo Automático de Totais
**Como** sistema,  
**quero** calcular os valores totais da OS automaticamente,  
**para que** o faturamento seja preciso.

**Critérios de Aceitação:**
- [ ] `laborTotal`, `partsTotal`, `totalAmount` recalculados a cada adição/remoção/edição
- [ ] `totalAmount = (laborTotal + partsTotal) × (1 - discountPercent / 100)`
- [ ] Cálculo executado no Service (sem lógica no Controller)
- [ ] Valores atualizados refletidos imediatamente no response

**Prioridade:** P1 | **Estimativa:** 3

---

### HU-018 — Listagem e Filtros de OS
**Como** usuário,  
**quero** listar e filtrar ordens de serviço,  
**para que** possa localizar rapidamente uma OS específica.

**Critérios de Aceitação:**
- [ ] `GET /api/service-orders` retorna lista paginada
- [ ] Filtros: `status`, `priority`, `customerId`, `vehicleId`, `mechanicId`, `orderNumber`, `dateFrom`, `dateTo`
- [ ] Frontend exibe tabela com badges coloridos por status

**Prioridade:** P1 | **Estimativa:** 5

---

## ÉPICO 8 — Dashboard

### HU-019 — Painel de KPIs
**Como** gerente,  
**quero** visualizar os principais indicadores em tempo real,  
**para que** possa tomar decisões operacionais rapidamente.

**Critérios de Aceitação:**
- [ ] `GET /api/dashboard/summary` retorna todos os KPIs
- [ ] Indicadores: OS abertas, em andamento, concluídas, entregues, do dia, do mês
- [ ] Faturamento do mês e contagem de peças com estoque baixo
- [ ] Últimas OS cadastradas (últimas 5)
- [ ] Frontend exibe cards com ícones e valores formatados

**Prioridade:** P1 | **Estimativa:** 5

---

## ÉPICO 9 — Relatórios

### HU-020 — Relatório de Faturamento
**Como** gerente,  
**quero** gerar um relatório de faturamento por período,  
**para que** possa analisar a receita da oficina.

**Critérios de Aceitação:**
- [ ] `GET /api/reports/billing?dateFrom=&dateTo=&format=PDF|XLSX`
- [ ] Conteúdo: total de OS, concluídas, mão de obra, peças, descontos, total geral, breakdown diário
- [ ] PDF gerado com iText7; XLSX com Apache POI
- [ ] Frontend oferece botões "Exportar PDF" e "Exportar Excel"

**Prioridade:** P1 | **Estimativa:** 8

---

### HU-021 — Relatório de OS, Serviços Realizados e Peças Utilizadas
**Como** gerente,  
**quero** relatórios detalhados de OS, serviços e peças por período,  
**para que** possa analisar a operação em detalhe.

**Critérios de Aceitação:**
- [ ] `GET /api/reports/service-orders` — lista de OS com status e totais
- [ ] `GET /api/reports/services-performed` — serviços mais realizados, frequência, receita
- [ ] `GET /api/reports/parts-used` — peças mais usadas, custo e receita
- [ ] Todos exportáveis em PDF e Excel

**Prioridade:** P1 | **Estimativa:** 8

---

### HU-022 — Relatório de Estoque e Produtividade por Mecânico
**Como** gerente,  
**quero** relatórios de estoque atual e produtividade dos mecânicos,  
**para que** possa gerenciar o inventário e o desempenho da equipe.

**Critérios de Aceitação:**
- [ ] `GET /api/reports/inventory` — estoque atual, valor total, alertas
- [ ] `GET /api/reports/mechanic-productivity?dateFrom=&dateTo=` — OS, serviços concluídos, tempo médio, receita e score
- [ ] Todos exportáveis em PDF e Excel

**Prioridade:** P2 | **Estimativa:** 8

---

## ÉPICO 10 — Gestão de Usuários (Admin)

### HU-023 — CRUD de Usuários
**Como** administrador,  
**quero** criar e gerenciar os usuários do sistema,  
**para que** cada operador tenha o acesso adequado ao seu perfil.

**Critérios de Aceitação:**
- [ ] `POST /api/users` cria usuário com nome, e-mail, senha e perfil
- [ ] E-mail duplicado retorna `409 Conflict`
- [ ] Senha armazenada como hash BCrypt
- [ ] `PUT /api/users/{id}` atualiza nome, e-mail e perfil
- [ ] `PATCH /api/users/{id}/toggle-active` ativa/desativa
- [ ] Somente `ADMIN` acessa os endpoints de usuários

**Prioridade:** P1 | **Estimativa:** 5

---

## Resumo do Backlog

| Épico | Histórias | Estimativa Total | Prioridade |
|---|---|---|---|
| 1 — Setup | HU-001 a HU-004 | 11 pts | P1 |
| 2 — Autenticação | HU-005 a HU-006 | 8 pts | P1 |
| 3 — Clientes | HU-007 a HU-008 | 11 pts | P1/P2 |
| 4 — Veículos | HU-009 | 8 pts | P1 |
| 5 — Serviços | HU-010 | 5 pts | P1 |
| 6 — Peças | HU-011 a HU-012 | 7 pts | P1 |
| 7 — OS (Core) | HU-013 a HU-018 | 40 pts | P1 |
| 8 — Dashboard | HU-019 | 5 pts | P1 |
| 9 — Relatórios | HU-020 a HU-022 | 24 pts | P1/P2 |
| 10 — Usuários | HU-023 | 5 pts | P1 |
| **Total** | **23 histórias** | **~124 pts** | |

---

## Ordem de Implementação Sugerida

```
Sprint 1:  HU-001, HU-002, HU-003, HU-004 (Setup + Infraestrutura)
Sprint 2:  HU-005, HU-006 (Autenticação + RBAC)
Sprint 3:  HU-007, HU-009, HU-023 (Clientes, Veículos, Usuários — cadastros base)
Sprint 4:  HU-010, HU-011, HU-012 (Serviços, Peças, Estoque)
Sprint 5:  HU-013, HU-014 (OS — criação e ciclo de vida)
Sprint 6:  HU-015, HU-016, HU-017, HU-018 (OS — itens, peças, cálculos, listagem)
Sprint 7:  HU-019 (Dashboard)
Sprint 8:  HU-020, HU-021, HU-022, HU-008 (Relatórios + históricos)
```
