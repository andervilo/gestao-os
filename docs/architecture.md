# Architecture — Sistema de Gestão de Oficina Mecânica (Gestão OS)

**Versão:** 1.0  
**Data:** 2026-03-01

---

## 1. Visão Geral

O **Gestão OS** adota arquitetura **cliente-servidor**, separando backend (API REST) do frontend (SPA Angular). A comunicação ocorre via HTTP/JSON com autenticação stateless por JWT.

```
┌─────────────────────────────────────────┐
│  Angular 19+ SPA (Tailwind CSS)         │
│  features/ | core/ | layouts/ | shared/ │
└──────────────────┬──────────────────────┘
                   │ HTTP/JSON + JWT
┌──────────────────▼──────────────────────┐
│  Spring Boot 3 (Java 21)                │
│  controller/ → service/ → repository/   │
│  model/ | config/ | mapper/ | exception/│
└──────────────────┬──────────────────────┘
                   │ JPA/JDBC
┌──────────────────▼──────────────────────┐
│  PostgreSQL 16 (Flyway migrations)      │
└─────────────────────────────────────────┘
```

---

## 2. Stack Tecnológica

### Backend

| Tecnologia | Função |
|---|---|
| Java 21 + Spring Boot 3 | Framework principal |
| Spring Security 6 + JWT | Autenticação e autorização |
| Spring Data JPA + Hibernate | ORM / Persistência |
| PostgreSQL 16 | Banco de dados relacional |
| Flyway | Migrações de banco |
| MapStruct | Mapeamento Entity ↔ DTO |
| Lombok | Redução de boilerplate |
| JPA Metamodel (modelgen) | Specifications type-safe |
| Springdoc OpenAPI 2 | Documentação Swagger/OpenAPI 3 |
| iText7 | Geração de relatórios PDF |
| Apache POI 5 | Geração de relatórios Excel |

### Frontend

| Tecnologia | Função |
|---|---|
| Angular 19+ (Standalone) | Framework SPA |
| TypeScript 5 | Linguagem base |
| Tailwind CSS 3 | Estilização responsiva |

### Infraestrutura

| Tecnologia | Função |
|---|---|
| Docker | Containerização |
| Docker Compose | Orquestração local |
| Nginx | Serve o bundle Angular em produção |

---

## 3. Arquitetura do Backend

### 3.1 Estrutura de Pacotes

```
com.gestao.os/
├── controller/       # REST Controllers (@RestController)
├── service/          # Lógica de negócio (@Service @Transactional)
├── repository/       # JPA Interfaces + Specifications
├── model/
│   ├── entity/       # Entidades JPA
│   ├── enums/        # Enums de domínio
│   ├── dto/          # Request / Response DTOs
│   └── vo/           # Value Objects @Embeddable (Documento, Email, Placa, Ano, Endereco)
├── config/           # Security, Swagger, CORS, Beans
├── mapper/           # MapStruct interfaces
└── exception/
    ├── custom/       # Exceções semânticas
    ├── handler/      # GlobalExceptionHandler (@ControllerAdvice)
    └── dto/          # ErrorResponse, FieldError
```

### 3.2 Fluxo de Requisição

```
[HTTP Request]
      │
      ▼
[JwtAuthenticationFilter]  ← valida token, popula SecurityContext
      │
      ▼
[Controller]  ← recebe, valida input (@Valid), chama Service
      │
      ▼
[Service]  ← regras de negócio, lança exceções semânticas
      │
      ▼
[Repository]  ← JpaRepository + Specification (filtros dinâmicos)
      │
      ▼
[PostgreSQL]
```

### 3.3 Camada de Controller

- `@RestController` + `@RequestMapping("/api/...")`
- Controle de acesso via `@PreAuthorize`
- Retorna `ResponseEntity<T>` com status HTTP explícito
- Nenhuma lógica de negócio; delega tudo ao Service

### 3.4 Camada de Service

- `@Service` + `@Transactional`
- Contém todas as regras de negócio
- Converte DTOs ↔ Entidades via MapStruct
- Lança exceções customizadas para erros de domínio

### 3.5 Camada de Repository

- Interfaces `JpaRepository<Entity, UUID>` + `JpaSpecificationExecutor<Entity>`
- Specifications em classes separadas, campos referenciados via **JPA Metamodel** (type-safe)
- Combina critérios com `Specification.where().and()`

```java
// Exemplo de Specification
public static Specification<Customer> hasName(String name) {
    return (root, query, cb) -> name == null ? null :
        cb.like(cb.lower(root.get(Customer_.name)), "%" + name.toLowerCase() + "%");
}
```

### 3.6 Tratamento de Erros

O `GlobalExceptionHandler` (`@RestControllerAdvice`) centraliza todas as exceções:

| Exceção | Status HTTP |
|---|---|
| `ResourceNotFoundException` | 404 |
| `BusinessException` | 422 |
| `DuplicateEntryException` | 409 |
| `InsufficientStockException` | 422 |
| `InvalidStatusTransitionException` | 422 |
| `MethodArgumentNotValidException` | 422 + `fieldErrors` |
| `AccessDeniedException` | 403 |
| Catch-all `Exception` | 500 |

**Resposta padrão:**
```json
{
  "timestamp": "2026-03-01T15:00:00",
  "status": 404,
  "error": "Not Found",
  "message": "Cliente com id '123' não encontrado",
  "path": "/api/customers/123"
}
```

### 3.7 Segurança (JWT + Spring Security)

- Autenticação **stateless** (sem sessão no servidor)
- `JwtAuthenticationFilter` intercepta todas as requisições
- Rota pública: apenas `POST /api/auth/login`
- Senhas armazenadas com **BCrypt** (strength 12)
- Senhas comparadas via `PasswordEncoder.matches()`

### 3.8 Paginação

- Todos os endpoints de listagem recebem `Pageable` via `@PageableDefault`
- Retornam `Page<ResponseDTO>` com metadados: `totalElements`, `totalPages`, `first`, `last`
- Parâmetros: `page` (default 0), `size` (default 20), `sort` (ex.: `name,asc`)

---

## 4. Arquitetura do Frontend

### 4.1 Estrutura de Pastas

```
src/app/
├── core/
│   ├── guards/          # AuthGuard, RoleGuard
│   ├── interceptors/    # JwtInterceptor, ErrorInterceptor
│   ├── services/        # AuthService, ApiService
│   └── models/          # Interfaces TypeScript
├── features/
│   ├── auth/            # Login
│   ├── dashboard/       # Painel principal
│   ├── customers/       # Clientes
│   ├── vehicles/        # Veículos
│   ├── services/        # Catálogo de serviços
│   ├── parts/           # Peças e estoque
│   ├── service-orders/  # Ordens de serviço
│   ├── reports/         # Relatórios
│   └── users/           # Gestão de usuários
├── layouts/
│   └── main-layout/     # Sidebar + header + router-outlet
└── shared/
    ├── components/      # Componentes reutilizáveis
    ├── pipes/           # Pipes de formatação
    └── directives/      # Diretivas utilitárias
```

### 4.2 Comunicação com API

- **JwtInterceptor:** injeta `Authorization: Bearer <token>` em todas as requisições
- **ErrorInterceptor:** redireciona para login em 401; exibe notificação em outros erros
- Um `Service` Angular por módulo de domínio (`CustomerService`, `ServiceOrderService`, etc.)

---

## 5. Modelo de Dados

| Tabela | Chave Única | Descrição |
|---|---|---|
| `users` | `email` | Operadores do sistema |
| `customers` | `cpf_cnpj` | Clientes da oficina |
| `vehicles` | `license_plate` | Veículos dos clientes |
| `services` | `code` | Catálogo de serviços |
| `parts` | `code` | Peças e gestão de estoque |
| `service_orders` | `order_number` | Ordens de serviço |
| `service_order_items` | — | Itens de serviço por OS |
| `part_usages` | — | Peças utilizadas por OS |

> Diagrama ER completo disponível no `prd.md` (seção 6).

---

## 6. Infraestrutura

### Docker Compose

```
postgres:5432  ←── backend:8080  ←── frontend:80 (Nginx)
```

### Dockerfiles

- **Backend:** build multi-stage (`maven:3.9-eclipse-temurin-21` → `eclipse-temurin:21-jre`)
- **Frontend:** build multi-stage (`node:20-alpine` → `nginx:alpine`)

### Variáveis de Ambiente (Backend)

| Variável | Descrição |
|---|---|
| `SPRING_DATASOURCE_URL` | URL JDBC do PostgreSQL |
| `SPRING_DATASOURCE_USERNAME` | Usuário do banco |
| `SPRING_DATASOURCE_PASSWORD` | Senha do banco |
| `APP_JWT_SECRET` | Chave secreta para assinar JWT |
| `APP_JWT_EXPIRATION` | Expiração do token (ms) |

---

## 7. Decisões de Arquitetura (ADRs)

### ADR-01: Arquitetura em Camadas (vs. Clean Architecture / DDD)

**Decisão:** Arquitetura em camadas simples (Controller → Service → Repository).

**Justificativa:** A aplicação é predominantemente CRUD-heavy. A overhead do DDD (Aggregates, Use Cases, Ports & Adapters) não se justifica para o volume de lógica de domínio presente. A camada simples é mais direta de manter e evoluir.

---

### ADR-02: JPA Specifications + Metamodel para Filtros Dinâmicos

**Decisão:** `JpaSpecificationExecutor` + JPA Metamodel ao invés de queries JPQL manuais.

**Justificativa:** Composição type-safe de critérios de filtro, reutilizável e segura a refactorings. Integração nativa com `Pageable`.

---

### ADR-03: MapStruct para Mapeamento Entity ↔ DTO

**Decisão:** MapStruct com processamento em tempo de compilação.

**Justificativa:** Performance superior ao mapeamento reflexivo (ModelMapper). Erros detectados em build time.

---

### ADR-04: Value Objects como `@Embeddable`

**Decisão:** `Documento`, `Email`, `Telefone`, `Placa`, `Ano` e `Endereco` como Value Objects imutáveis anotados com `@Embeddable`, embutidos nas entidades via `@Embedded`.

**Justificativa:**
- Centraliza e encapsula as regras de validação de domínio (dígito verificador, formato de placa, etc.)
- Os campos do VO são colunas da tabela da entidade dona (sem tabela extra), sem custo de JOIN.
- Quando necessário (e.g., dois VOs do mesmo tipo na mesma entidade), `@AttributeOverrides` renomeia as colunas.
- O mapper MapStruct converte transparentemente VO ↔ `String`/`Integer` na fronteira de API.
- VOs são imutáveis (sem setters); a validação ocorre no construtor, garantindo que nunca existam instâncias em estado inválido.
