# PRD — Sistema de Gestão de Oficina Mecânica (Gestão OS)

**Versão:** 1.0  
**Data:** 2026-03-01  
**Status:** Draft

---

## 1. Visão Geral

Sistema web completo para gestão de oficinas mecânicas de veículos leves. Permite controlar o ciclo de vida completo de uma ordem de serviço — desde a entrada do veículo até a entrega ao cliente — integrando cadastros, estoque de peças, catálogo de serviços, relatórios e controle de acesso por perfil de usuário.

### 1.1 Problema

Oficinas mecânicas de pequeno e médio porte gerenciam seus atendimentos de forma manual (papel, planilhas, WhatsApp), o que gera:

- Perda de histórico de atendimentos por cliente/veículo
- Dificuldade de controle de estoque de peças
- Falta de visibilidade financeira (faturamento, custos)
- Processos de orçamento lentos e sujeitos a erros
- Ausência de rastreabilidade de quem executou cada serviço

### 1.2 Solução

Plataforma web responsiva com backend robusto (API REST) e frontend intuitivo, cobrindo:

- Cadastro de clientes, veículos, serviços e peças
- Gestão completa de Ordens de Serviço (OS)
- Controle de estoque com alertas de estoque mínimo
- Relatórios analíticos com exportação em PDF e Excel
- Autenticação JWT com controle de perfis de acesso

---

## 2. Usuários e Perfis

| Perfil | Descrição | Permissões |
|---|---|---|
| **ADMIN** | Administrador do sistema | Acesso total, incluindo gestão de usuários e configurações |
| **MANAGER** | Gerente da oficina | Acesso a relatórios, aprovação de orçamentos, visão geral |
| **RECEPTIONIST** | Recepcionista | Abertura de OS, cadastro de clientes/veículos, atendimento |
| **MECHANIC** | Mecânico | Visualização e execução das OS atribuídas, lançamento de serviços e peças |

---

## 3. Funcionalidades

### 3.1 Autenticação e Segurança

- Login com e-mail e senha
- Autenticação via JWT (JSON Web Token)
- Controle de acesso baseado em perfil (RBAC)
- Logout e expiração de sessão

### 3.2 Gerenciamento de Clientes

- Cadastro de clientes Pessoa Física (CPF) e Pessoa Jurídica (CNPJ)
- Campos: nome, CPF/CNPJ, e-mail, telefone, endereço completo (logradouro, cidade, estado, CEP)
- Ativação/desativação de cadastro
- Listagem com filtros e busca por nome, CPF/CNPJ e cidade
- Histórico de atendimentos por cliente

### 3.3 Gerenciamento de Veículos

- Cadastro de veículos vinculados a um cliente
- Campos: placa, marca, modelo, cor, ano, número de chassi, número do motor, quilometragem atual, tipo de combustível
- Tipos de combustível: Gasolina, Etanol, Flex, Diesel, Elétrico, Híbrido
- Ativação/desativação
- Histórico de OS por veículo

### 3.4 Catálogo de Serviços

- Cadastro de serviços com código único
- Campos: código, nome, descrição, categoria, preço padrão, tempo estimado (minutos)
- Categorias: Manutenção, Reparo, Inspeção, Elétrica, Suspensão, Freios, Motor, Câmbio, Ar-condicionado, Outros
- Ativação/desativação

### 3.5 Controle de Peças e Estoque

- Cadastro de peças com código único
- Campos: código, nome, descrição, marca, categoria, preço de custo, preço de venda, quantidade em estoque, estoque mínimo, localização física
- Categorias: Filtro, Freio, Suspensão, Motor, Elétrica, Câmbio, Arrefecimento, Combustível, Lataria, Outros
- Alertas de estoque baixo (quantidade ≤ estoque mínimo)
- Destaque visual para peças sem estoque

### 3.6 Ordens de Serviço (Core)

#### Ciclo de Vida (Status)

```
OPEN → AWAITING_APPROVAL → APPROVED → IN_PROGRESS → AWAITING_PARTS → COMPLETED → DELIVERED
                                                                                         ↑
                                                               CANCELLED ←──────────────┘
```

| Status | Descrição |
|---|---|
| `OPEN` | OS criada, aguardando diagnóstico |
| `AWAITING_APPROVAL` | Orçamento enviado, aguardando aprovação do cliente |
| `APPROVED` | Cliente aprovou o orçamento |
| `IN_PROGRESS` | Serviço em execução |
| `AWAITING_PARTS` | Aguardando chegada de peças |
| `COMPLETED` | Serviço finalizado, aguardando entrega |
| `DELIVERED` | Veículo entregue ao cliente |
| `CANCELLED` | OS cancelada |

#### Prioridades

| Valor | Descrição |
|---|---|
| `LOW` | Baixa prioridade |
| `MEDIUM` | Prioridade normal (padrão) |
| `HIGH` | Alta prioridade |
| `URGENT` | Urgente |

#### Dados da OS

- **Identificação:** número único (gerado automaticamente), cliente, veículo, mecânico responsável, criado por
- **Entrada:** data/hora de entrada, quilometragem de entrada, reclamação do cliente, diagnóstico técnico
- **Prazos:** data estimada de conclusão, data real de conclusão, data de entrega
- **Financeiro:** subtotal de mão de obra, subtotal de peças, percentual de desconto, valor total
- **Observações internas**

#### Itens de Serviço

Cada OS pode ter múltiplos itens de serviço:

- Serviço do catálogo, mecânico executante, descrição adicional, quantidade, preço unitário, desconto
- Status individual: Pendente → Em andamento → Concluído / Cancelado
- Registro de data/hora de início e conclusão

#### Uso de Peças

Cada OS pode ter múltiplas peças utilizadas:

- Peça do estoque, quantidade, preço unitário na data do uso
- Baixa automática no estoque ao adicionar à OS

#### Cálculo Automático de Totais

```
laborTotal  = Σ(itens de serviço)
partsTotal  = Σ(peças utilizadas)
subtotal    = laborTotal + partsTotal
discount    = subtotal × discountPercent / 100
totalAmount = subtotal - discount
```

### 3.7 Dashboard

Visão executiva com indicadores em tempo real:

- Total de OS abertas, em andamento, concluídas e entregues
- Total de OS do dia/mês
- Faturamento do mês
- Peças com estoque baixo
- OS por status (gráfico)
- Últimas OS cadastradas

### 3.8 Relatórios

Todos com suporte a exportação em **PDF** e **Excel (.xlsx)**:

| Relatório | Filtros | Conteúdo |
|---|---|---|
| **Faturamento** | Período (data início/fim) | Total de OS, concluídas, mão de obra, peças, descontos, total geral, breakdown diário |
| **Ordens de Serviço** | Período | Listagem de OS com status, totais e resumo por status |
| **Serviços Realizados** | Período | Serviços mais executados, frequência, receita por serviço |
| **Peças Utilizadas** | Período | Peças mais usadas, quantidades, custo, receita e lucro |
| **Estoque** | — | Listagem do estoque atual, valor total, alertas de baixo estoque |
| **Produtividade por Mecânico** | Período | OS atribuídas, serviços concluídos, tempo médio, receita gerada, score de produtividade |

### 3.9 Gestão de Usuários (Admin)

- Cadastro de usuários do sistema com nome, e-mail, senha e perfil
- Ativação/desativação de usuários
- Alteração de perfil de acesso

---

## 4. Requisitos Não Funcionais

| Requisito | Descrição |
|---|---|
| **Segurança** | Senhas hasheadas com BCrypt; autenticação stateless via JWT |
| **Paginação** | Todas as listagens retornam `Page<T>` do Spring Data com suporte a `page`, `size` e `sort` via query params |
| **Filtros Dinâmicos** | Filtros combinados por múltiplos campos usando JPA Specifications geradas com JPA Metamodel (type-safe); parâmetros opcionais via query params |
| **Tratamento de Erros** | Custom exceptions semânticas (ex.: `ResourceNotFoundException`, `BusinessException`, `DuplicateEntryException`) capturadas por um `@ControllerAdvice` global que retorna respostas padronizadas com `timestamp`, `status`, `error`, `message` e `path` |
| **Validação** | Validação de entrada em todas as APIs com Bean Validation (`@Valid`); erros de validação detalhados por campo no response de erro |
| **Documentação** | API documentada via Swagger/OpenAPI 3 |
| **Containerização** | Backend e frontend empacotados em containers Docker |
| **Responsividade** | Interface adaptada para desktops e tablets |
| **Observabilidade** | Logs estruturados via SLF4J/Logback |

---

## 5. Stack Tecnológica

### Backend

| Tecnologia | Uso |
|---|---|
| Java 21 + Spring Boot 3 | Framework principal |
| Spring Security + JWT | Autenticação e autorização |
| Spring Data JPA + Hibernate | Persistência |
| PostgreSQL | Banco de dados principal |
| Flyway | Migrations de banco de dados |
| MapStruct | Mapeamento entre entidades e DTOs |
| Lombok | Redução de boilerplate |
| JPA Metamodel (modelgen) | Specifications type-safe para filtros dinâmicos |
| Springdoc OpenAPI (Swagger) | Documentação da API |
| iText7 | Geração de relatórios PDF |
| Apache POI | Geração de relatórios Excel |

### Frontend

| Tecnologia | Uso |
|---|---|
| Angular 19+ (Standalone Components) | Framework principal |
| Tailwind CSS | Estilização |
| TypeScript | Linguagem base |

### Infraestrutura

| Tecnologia | Uso |
|---|---|
| Docker + Docker Compose | Containerização |
| Nginx | Servidor do frontend em produção |

---

## 6. Modelo de Domínio

```mermaid
erDiagram
    USER ||--o{ SERVICE_ORDER : "cria / executa"
    CUSTOMER ||--o{ VEHICLE : possui
    CUSTOMER ||--o{ SERVICE_ORDER : solicita
    VEHICLE ||--o{ SERVICE_ORDER : "é atendido em"
    SERVICE_ORDER ||--|{ SERVICE_ORDER_ITEM : contém
    SERVICE_ORDER ||--o{ PART_USAGE : usa
    SERVICE ||--o{ SERVICE_ORDER_ITEM : "é aplicado em"
    PART ||--o{ PART_USAGE : "é utilizada em"

    USER {
        uuid id PK
        string name
        string email UK
        string password
        enum role
        boolean active
    }

    CUSTOMER {
        uuid id PK
        string name
        string cpfCnpj UK
        enum personType
        string email
        string phone
        string address
        string city
        string state
        string zipCode
        boolean active
    }

    VEHICLE {
        uuid id PK
        uuid customerId FK
        string licensePlate UK
        string brand
        string model
        string color
        int year
        string chassisNumber
        string engineNumber
        int currentMileage
        enum fuelType
        boolean active
    }

    SERVICE_ORDER {
        uuid id PK
        string orderNumber UK
        uuid customerId FK
        uuid vehicleId FK
        uuid mechanicId FK
        uuid createdById FK
        int entryMileage
        string customerComplaint
        string technicalDiagnosis
        enum status
        enum priority
        datetime entryDate
        datetime estimatedCompletionDate
        datetime completionDate
        datetime deliveryDate
        decimal laborTotal
        decimal partsTotal
        decimal discountPercent
        decimal totalAmount
        string internalNotes
    }

    SERVICE {
        uuid id PK
        string code UK
        string name
        string description
        enum category
        decimal price
        int estimatedMinutes
        boolean active
    }

    SERVICE_ORDER_ITEM {
        uuid id PK
        uuid serviceOrderId FK
        uuid serviceId FK
        uuid mechanicId FK
        string description
        int quantity
        decimal unitPrice
        decimal discount
        decimal totalPrice
        enum status
        datetime startedAt
        datetime completedAt
    }

    PART {
        uuid id PK
        string code UK
        string name
        string brand
        enum category
        decimal costPrice
        decimal salePrice
        int stockQuantity
        int minStockLevel
        string location
        boolean active
    }

    PART_USAGE {
        uuid id PK
        uuid serviceOrderId FK
        uuid partId FK
        int quantity
        decimal unitPrice
        decimal totalPrice
        datetime usedAt
    }
```

---

## 7. Arquitetura

O backend segue uma **arquitetura em camadas simples** (Layered Architecture):

```
controller/   → Controllers REST; recebem requisições e retornam respostas HTTP
service/      → Lógica de negócio; orquestram repositórios e outras dependências
repository/   → Interfaces JPA + Specifications para filtros dinâmicos
model/
  entity/     → Entidades JPA mapeadas para as tabelas
  enums/      → Enumerações do domínio
  dto/        → Objetos de transferência (Request / Response / PageResponse)
  vo/         → Value Objects (ex.: CPF, Placa, E-mail)
config/       → Configurações do Spring (Security, Swagger, CORS, etc.)
mapper/       → Interfaces MapStruct para conversão entre entidades e DTOs
exception/
  custom/     → Exceções semânticas (ResourceNotFoundException, BusinessException…)
  handler/    → GlobalExceptionHandler (@ControllerAdvice) com resposta padronizada
  dto/        → ErrorResponse (timestamp, status, error, message, path, fieldErrors)
```

### Padrão de resposta para erros

```json
{
  "timestamp": "2026-03-01T15:00:00",
  "status": 404,
  "error": "Not Found",
  "message": "Cliente com id '123' não encontrado",
  "path": "/api/customers/123"
}
```

Para erros de validação, o campo `fieldErrors` é adicionado:

```json
{
  "timestamp": "2026-03-01T15:00:00",
  "status": 422,
  "error": "Unprocessable Entity",
  "message": "Erros de validação",
  "path": "/api/customers",
  "fieldErrors": [
    { "field": "cpfCnpj", "message": "CPF/CNPJ inválido" }
  ]
}
```

### Padrão de resposta paginada

Todas as listagens seguem o formato `Page<T>` do Spring Data:

```json
{
  "content": [...],
  "pageable": { "pageNumber": 0, "pageSize": 20, "sort": "name,asc" },
  "totalElements": 150,
  "totalPages": 8,
  "last": false
}
```

O frontend segue arquitetura **Feature-based** com **Standalone Components** do Angular 19+:

```
core/            → Guards, Interceptors, Services, Models
features/        → Módulos de funcionalidade (auth, dashboard, customers, etc.)
layouts/         → Layout principal com sidebar
shared/          → Componentes e pipes reutilizáveis
```

---

## 8. Endpoints Principais (API REST)

| Recurso | Base Path |
|---|---|
| Autenticação | `POST /api/auth/login` |
| Clientes | `/api/customers` |
| Veículos | `/api/vehicles` |
| Serviços | `/api/services` |
| Peças | `/api/parts` |
| Ordens de Serviço | `/api/service-orders` |
| Usuários | `/api/users` |
| Relatórios | `/api/reports` |

Documentação completa disponível via Swagger UI em `/swagger-ui.html`.

---

## 9. Fora de Escopo (v1.0)

- Integração com gateway de pagamento
- Envio de notificações por SMS/e-mail ao cliente
- App mobile nativo
- Integração com fornecedores para pedido de peças
- Módulo financeiro completo (contas a pagar/receber)
- Multi-tenancy (múltiplas oficinas em uma instância)
