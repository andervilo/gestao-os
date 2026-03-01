# Requirements — Sistema de Gestão de Oficina Mecânica (Gestão OS)

**Versão:** 1.0  
**Data:** 2026-03-01  
**Derivado de:** `prd.md` v1.0

---

## 1. Convenções

- **RF** = Requisito Funcional  
- **RNF** = Requisito Não Funcional  
- **Prioridade:** Must (obrigatório no MVP) | Should (altamente desejável) | Could (opcional)

---

## 2. Requisitos Funcionais

### 2.1 Autenticação e Segurança

| ID | Requisito | Prioridade |
|---|---|---|
| RF-AUTH-01 | O sistema deve permitir login com e-mail e senha | Must |
| RF-AUTH-02 | O sistema deve gerar um JWT com expiração configurável após login bem-sucedido | Must |
| RF-AUTH-03 | O sistema deve rejeitar requisições sem token JWT válido com 401 | Must |
| RF-AUTH-04 | O sistema deve aplicar controle de acesso por perfil (RBAC) em todos os endpoints | Must |
| RF-AUTH-05 | O sistema deve impedir acesso de usuários com conta desativada | Must |

### 2.2 Gerenciamento de Clientes

| ID | Requisito | Prioridade |
|---|---|---|
| RF-CLI-01 | O sistema deve permitir cadastrar clientes PF (CPF) e PJ (CNPJ) | Must |
| RF-CLI-02 | O sistema deve validar CPF e CNPJ pelo algoritmo de dígito verificador | Must |
| RF-CLI-03 | O sistema deve rejeitar cadastro com CPF/CNPJ já existente (único) | Must |
| RF-CLI-04 | O sistema deve permitir listar clientes com paginação | Must |
| RF-CLI-05 | O sistema deve permitir filtrar clientes por nome, CPF/CNPJ e cidade | Must |
| RF-CLI-06 | O sistema deve permitir ativar e desativar o cadastro de um cliente | Must |
| RF-CLI-07 | O sistema deve exibir o histórico de OS de um cliente | Must |

### 2.3 Gerenciamento de Veículos

| ID | Requisito | Prioridade |
|---|---|---|
| RF-VEI-01 | O sistema deve permitir cadastrar veículos vinculados a um cliente | Must |
| RF-VEI-02 | O sistema deve validar a placa no formato brasileiro (padrão antigo e Mercosul) | Must |
| RF-VEI-03 | O sistema deve rejeitar cadastro com placa já existente | Must |
| RF-VEI-04 | O sistema deve listar veículos com paginação e filtros (cliente, placa, marca, modelo) | Must |
| RF-VEI-05 | O sistema deve permitir ativar e desativar veículos | Must |
| RF-VEI-06 | O sistema deve exibir o histórico de OS de um veículo | Must |

### 2.4 Catálogo de Serviços

| ID | Requisito | Prioridade |
|---|---|---|
| RF-SVC-01 | O sistema deve permitir cadastrar serviços com código único | Must |
| RF-SVC-02 | O sistema deve associar cada serviço a uma categoria predefinida | Must |
| RF-SVC-03 | O sistema deve armazenar preço padrão e tempo estimado (minutos) por serviço | Must |
| RF-SVC-04 | O sistema deve permitir ativar e desativar serviços | Must |
| RF-SVC-05 | O sistema deve listar serviços com paginação e filtros (nome, categoria, ativo) | Must |

### 2.5 Controle de Peças e Estoque

| ID | Requisito | Prioridade |
|---|---|---|
| RF-PEÇ-01 | O sistema deve permitir cadastrar peças com código único | Must |
| RF-PEÇ-02 | O sistema deve armazenar preço de custo, preço de venda, quantidade e estoque mínimo | Must |
| RF-PEÇ-03 | O sistema deve sinalizar peças com `stockQuantity <= minStockLevel` como estoque baixo | Must |
| RF-PEÇ-04 | O sistema deve retornar uma listagem de todas as peças com estoque baixo | Must |
| RF-PEÇ-05 | O sistema deve permitir ativar e desativar peças | Must |
| RF-PEÇ-06 | O sistema deve listar peças com paginação e filtros (nome, código, categoria, ativo) | Must |

### 2.6 Ordens de Serviço

| ID | Requisito | Prioridade |
|---|---|---|
| RF-OS-01 | O sistema deve gerar automaticamente um número único de OS no padrão `OS-YYYYMMDD-NNNNN` | Must |
| RF-OS-02 | O sistema deve suportar o ciclo de vida completo de status da OS | Must |
| RF-OS-03 | O sistema deve validar transições de status conforme as regras definidas | Must |
| RF-OS-04 | O sistema deve permitir adicionar e remover itens de serviço a uma OS | Must |
| RF-OS-05 | O sistema deve permitir adicionar e remover peças a uma OS | Must |
| RF-OS-06 | Ao adicionar uma peça, o sistema deve verificar se há estoque suficiente | Must |
| RF-OS-07 | Ao adicionar uma peça, o sistema deve decrementar automaticamente o estoque | Must |
| RF-OS-08 | Ao remover uma peça de uma OS, o sistema deve restaurar o estoque | Must |
| RF-OS-09 | O sistema deve calcular automaticamente `laborTotal`, `partsTotal` e `totalAmount` a cada alteração | Must |
| RF-OS-10 | O sistema deve registrar o mecânico responsável e o usuário criador da OS | Must |
| RF-OS-11 | O sistema deve permitir filtrar OS por status, prioridade, cliente, veículo, mecânico e período | Must |
| RF-OS-12 | O sistema deve permitir definir prioridade da OS (`LOW`, `MEDIUM`, `HIGH`, `URGENT`) | Must |
| RF-OS-13 | Cada item de serviço da OS deve ter status individual (Pendente, Em andamento, Concluído, Cancelado) | Should |
| RF-OS-14 | O sistema deve registrar data/hora de início e conclusão de cada item de serviço | Should |

### 2.7 Dashboard

| ID | Requisito | Prioridade |
|---|---|---|
| RF-DASH-01 | O sistema deve exibir a contagem de OS por status (abertas, em andamento, concluídas, entregues) | Must |
| RF-DASH-02 | O sistema deve exibir o faturamento do mês em tempo real | Must |
| RF-DASH-03 | O sistema deve exibir a contagem de peças com estoque baixo | Must |
| RF-DASH-04 | O sistema deve exibir as últimas OS cadastradas | Should |

### 2.8 Relatórios

| ID | Requisito | Prioridade |
|---|---|---|
| RF-REL-01 | O sistema deve gerar relatório de Faturamento por período em PDF e Excel | Must |
| RF-REL-02 | O sistema deve gerar relatório de Ordens de Serviço por período em PDF e Excel | Must |
| RF-REL-03 | O sistema deve gerar relatório de Serviços Realizados por período em PDF e Excel | Must |
| RF-REL-04 | O sistema deve gerar relatório de Peças Utilizadas por período em PDF e Excel | Must |
| RF-REL-05 | O sistema deve gerar relatório de Estoque atual em PDF e Excel | Must |
| RF-REL-06 | O sistema deve gerar relatório de Produtividade por Mecânico por período em PDF e Excel | Should |

### 2.9 Gestão de Usuários

| ID | Requisito | Prioridade |
|---|---|---|
| RF-USR-01 | O sistema deve permitir que ADMIN crie usuários com nome, e-mail, senha e perfil | Must |
| RF-USR-02 | O sistema deve permitir que ADMIN altere o perfil de acesso de um usuário | Must |
| RF-USR-03 | O sistema deve permitir que ADMIN ative e desative usuários | Must |
| RF-USR-04 | O sistema deve rejeitar cadastro de e-mail já existente | Must |

---

## 3. Requisitos Não Funcionais

### 3.1 Segurança

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-SEG-01 | Autenticação stateless via JWT | Token sem estado; sem sessão no servidor |
| RNF-SEG-02 | Senhas armazenadas com BCrypt | Strength mínimo 12 |
| RNF-SEG-03 | Todos os endpoints protegidos por RBAC | Exceção: `POST /api/auth/login` |
| RNF-SEG-04 | HTTPS em produção | Implementado na camada de infraestrutura (Nginx) |

### 3.2 Paginação

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-PAG-01 | Todas as listagens devem ser paginadas | Usando `Page<T>` do Spring Data |
| RNF-PAG-02 | Suporte a parâmetros `page`, `size` e `sort` via query params | Defaults: `page=0`, `size=20` |
| RNF-PAG-03 | Resposta deve incluir `totalElements`, `totalPages`, `first`, `last` | Metadados de paginação padrão |

### 3.3 Filtros Dinâmicos

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-FIL-01 | Filtros implementados com JPA Specifications | Combinação opcional de múltiplos campos |
| RNF-FIL-02 | Usar JPA Metamodel (modelgen) para Specifications type-safe | Evitar strings literais de campo |
| RNF-FIL-03 | Parâmetros de filtro são todos opcionais | Ausência do param ignora o critério |

### 3.4 Tratamento de Erros

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-ERR-01 | Exceções semânticas customizadas por categoria de erro | `ResourceNotFoundException`, `BusinessException`, `DuplicateEntryException`, etc. |
| RNF-ERR-02 | GlobalExceptionHandler (`@ControllerAdvice`) centralizado | Captura todas as exceções não tratadas |
| RNF-ERR-03 | Resposta de erro padronizada com `timestamp`, `status`, `error`, `message`, `path` | JSON consistente para todos os erros |
| RNF-ERR-04 | Erros de validação (`@Valid`) incluem lista `fieldErrors` | Detalhamento por campo |

### 3.5 Validação

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-VAL-01 | Validação de entrada via Bean Validation (`@Valid`) em todos os controllers | Anotações JSR-380 nas DTOs |
| RNF-VAL-02 | Value Objects com validação de domínio (CPF, CNPJ, Placa, E-mail) | Validação de dígito verificador para documentos |

### 3.6 Documentação

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-DOC-01 | API documentada via Swagger/OpenAPI 3 | Acesso em `/swagger-ui.html` |
| RNF-DOC-02 | Todos os endpoints documentados com descrição, parâmetros e exemplos de resposta | Springdoc OpenAPI |

### 3.7 Containerização e Deploy

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-INF-01 | Backend empacotado em container Docker | `Dockerfile` com build multi-stage |
| RNF-INF-02 | Frontend servido via Nginx em container Docker | Build Angular + Nginx |
| RNF-INF-03 | Orquestração via `docker-compose.yml` | Serviços: backend, frontend, banco de dados |

### 3.8 Responsividade

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-UI-01 | Interface adaptada para desktops e tablets | Layout responsivo via Tailwind CSS |

### 3.9 Observabilidade

| ID | Requisito | Detalhes |
|---|---|---|
| RNF-OBS-01 | Logs estruturados via SLF4J/Logback | Nível INFO em produção |

---

## 4. Restrições

- O sistema **não** oferecerá integração com gateways de pagamento em v1.0.
- O sistema **não** enviará notificações por SMS ou e-mail em v1.0.
- O sistema **não** suportará múltiplas oficinas (multi-tenancy) em v1.0.
- O sistema **deve** usar PostgreSQL como banco de dados; o uso de outros SGBDs não é suportado.
- Migrações de banco de dados **devem** ser gerenciadas exclusivamente pelo Flyway.
