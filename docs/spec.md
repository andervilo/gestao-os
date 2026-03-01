# Spec — Sistema de Gestão de Oficina Mecânica (Gestão OS)

**Versão:** 1.0  
**Data:** 2026-03-01  
**Derivado de:** `prd.md` v1.0

---

## 1. Escopo

Este documento detalha as especificações técnicas de implementação para o sistema **Gestão OS**. Complementa o PRD ao traduzir requisitos de negócio em contratos técnicos, regras de validação, comportamentos esperados de API e modelos de dados.

---

## 2. Módulo de Autenticação (`/api/auth`)

### 2.1 Login

**Endpoint:** `POST /api/auth/login`

**Request:**
```json
{
  "email": "user@oficina.com",
  "password": "senha123"
}
```

**Response (200 OK):**
```json
{
  "token": "<jwt>",
  "type": "Bearer",
  "userId": "uuid",
  "name": "João Silva",
  "role": "RECEPTIONIST"
}
```

**Regras:**
- Senha comparada com hash BCrypt armazenado.
- JWT com expiração configurável (padrão: 8 horas).
- Conta inativa (`active = false`) retorna `403 Forbidden`.

**Erros:**
| Status | Mensagem |
|---|---|
| 401 | Credenciais inválidas |
| 403 | Conta desativada |

---

## 3. Módulo de Clientes (`/api/customers`)

### 3.1 Modelo de Dados

| Campo | Tipo | Constraints |
|---|---|---|
| `id` | UUID | PK, gerado automaticamente |
| `name` | String | NotBlank, max 150 |
| `cpfCnpj` | String | NotBlank, válido (CPF 11 dígitos / CNPJ 14 dígitos), único |
| `personType` | Enum | `PF` ou `PJ`, obrigatório |
| `email` | String | Formato e-mail válido, max 150 |
| `phone` | String | max 20 |
| `address` | String | max 255 |
| `city` | String | max 100 |
| `state` | String | 2 caracteres (UF) |
| `zipCode` | String | 8 dígitos |
| `active` | Boolean | default `true` |

### 3.2 Endpoints

| Método | Path | Perfis | Descrição |
|---|---|---|---|
| `GET` | `/api/customers` | Todos | Listar com paginação e filtros |
| `GET` | `/api/customers/{id}` | Todos | Buscar por ID |
| `POST` | `/api/customers` | ADMIN, MANAGER, RECEPTIONIST | Criar cliente |
| `PUT` | `/api/customers/{id}` | ADMIN, MANAGER, RECEPTIONIST | Atualizar cliente |
| `PATCH` | `/api/customers/{id}/toggle-active` | ADMIN, MANAGER | Ativar/desativar |
| `GET` | `/api/customers/{id}/service-orders` | Todos | Histórico de OS |

### 3.3 Filtros de Listagem

Query params: `name`, `cpfCnpj`, `city`, `active`, `page` (default 0), `size` (default 20), `sort` (default `name,asc`).

---

## 4. Módulo de Veículos (`/api/vehicles`)

### 4.1 Modelo de Dados

| Campo | Tipo | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `customerId` | UUID | FK → Customer, obrigatório |
| `licensePlate` | String | Formato placa brasileira, único |
| `brand` | String | NotBlank, max 50 |
| `model` | String | NotBlank, max 100 |
| `color` | String | max 50 |
| `year` | Integer | min 1900, max anoAtual+1 |
| `chassisNumber` | String | max 17 |
| `engineNumber` | String | max 50 |
| `currentMileage` | Integer | min 0 |
| `fuelType` | Enum | `GASOLINE`, `ETHANOL`, `FLEX`, `DIESEL`, `ELECTRIC`, `HYBRID` |
| `active` | Boolean | default `true` |

### 4.2 Endpoints

| Método | Path | Perfis | Descrição |
|---|---|---|---|
| `GET` | `/api/vehicles` | Todos | Listar com paginação e filtros |
| `GET` | `/api/vehicles/{id}` | Todos | Buscar por ID |
| `POST` | `/api/vehicles` | ADMIN, MANAGER, RECEPTIONIST | Criar veículo |
| `PUT` | `/api/vehicles/{id}` | ADMIN, MANAGER, RECEPTIONIST | Atualizar veículo |
| `PATCH` | `/api/vehicles/{id}/toggle-active` | ADMIN, MANAGER | Ativar/desativar |
| `GET` | `/api/vehicles/{id}/service-orders` | Todos | Histórico de OS |

### 4.3 Filtros de Listagem

Query params: `customerId`, `licensePlate`, `brand`, `model`, `fuelType`, `active`.

---

## 5. Módulo de Serviços (`/api/services`)

### 5.1 Modelo de Dados

| Campo | Tipo | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `code` | String | NotBlank, único, max 20 |
| `name` | String | NotBlank, max 150 |
| `description` | String | max 500 |
| `category` | Enum | Ver categorias no PRD |
| `price` | BigDecimal | min 0.00 |
| `estimatedMinutes` | Integer | min 1 |
| `active` | Boolean | default `true` |

### 5.2 Endpoints

| Método | Path | Perfis | Descrição |
|---|---|---|---|
| `GET` | `/api/services` | Todos | Listar com paginação e filtros |
| `GET` | `/api/services/{id}` | Todos | Buscar por ID |
| `POST` | `/api/services` | ADMIN, MANAGER | Criar serviço |
| `PUT` | `/api/services/{id}` | ADMIN, MANAGER | Atualizar serviço |
| `PATCH` | `/api/services/{id}/toggle-active` | ADMIN, MANAGER | Ativar/desativar |

---

## 6. Módulo de Peças (`/api/parts`)

### 6.1 Modelo de Dados

| Campo | Tipo | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `code` | String | NotBlank, único, max 20 |
| `name` | String | NotBlank, max 150 |
| `description` | String | max 500 |
| `brand` | String | max 100 |
| `category` | Enum | Ver categorias no PRD |
| `costPrice` | BigDecimal | min 0.00 |
| `salePrice` | BigDecimal | min 0.00 |
| `stockQuantity` | Integer | min 0 |
| `minStockLevel` | Integer | min 0 |
| `location` | String | max 100 |
| `active` | Boolean | default `true` |

### 6.2 Endpoints

| Método | Path | Perfis | Descrição |
|---|---|---|---|
| `GET` | `/api/parts` | Todos | Listar com paginação e filtros |
| `GET` | `/api/parts/{id}` | Todos | Buscar por ID |
| `GET` | `/api/parts/low-stock` | Todos | Peças com estoque ≤ mínimo |
| `POST` | `/api/parts` | ADMIN, MANAGER | Criar peça |
| `PUT` | `/api/parts/{id}` | ADMIN, MANAGER | Atualizar peça |
| `PATCH` | `/api/parts/{id}/toggle-active` | ADMIN, MANAGER | Ativar/desativar |

---

## 7. Módulo de Ordens de Serviço (`/api/service-orders`)

### 7.1 Modelo de Dados — OS

Ver diagrama ER no PRD (seção 6).

**Número de OS:** Gerado automaticamente no padrão `OS-YYYYMMDD-NNNNN` (ex.: `OS-20260301-00001`).

### 7.2 Endpoints de OS

| Método | Path | Perfis | Descrição |
|---|---|---|---|
| `GET` | `/api/service-orders` | Todos | Listar com paginação e filtros |
| `GET` | `/api/service-orders/{id}` | Todos | Buscar OS completa |
| `POST` | `/api/service-orders` | ADMIN, MANAGER, RECEPTIONIST | Criar OS (status inicial: `OPEN`) |
| `PUT` | `/api/service-orders/{id}` | ADMIN, MANAGER, RECEPTIONIST | Atualizar dados gerais |
| `PATCH` | `/api/service-orders/{id}/status` | Conforme regra de transição | Avançar/cancelar status |

### 7.3 Transições de Status Permitidas

| De | Para | Perfis autorizados |
|---|---|---|
| `OPEN` | `AWAITING_APPROVAL` | RECEPTIONIST, MANAGER, ADMIN |
| `AWAITING_APPROVAL` | `APPROVED` | MANAGER, ADMIN |
| `AWAITING_APPROVAL` | `CANCELLED` | MANAGER, ADMIN |
| `APPROVED` | `IN_PROGRESS` | MECHANIC, MANAGER, ADMIN |
| `IN_PROGRESS` | `AWAITING_PARTS` | MECHANIC, MANAGER, ADMIN |
| `AWAITING_PARTS` | `IN_PROGRESS` | MECHANIC, MANAGER, ADMIN |
| `IN_PROGRESS` | `COMPLETED` | MECHANIC, MANAGER, ADMIN |
| `COMPLETED` | `DELIVERED` | RECEPTIONIST, MANAGER, ADMIN |
| `COMPLETED` | `CANCELLED` | MANAGER, ADMIN |

Qualquer transição inválida retorna `422 Unprocessable Entity` com mensagem descritiva.

### 7.4 Itens de Serviço

| Método | Path | Descrição |
|---|---|---|
| `POST` | `/api/service-orders/{id}/items` | Adicionar item de serviço |
| `PUT` | `/api/service-orders/{id}/items/{itemId}` | Atualizar item |
| `DELETE` | `/api/service-orders/{id}/items/{itemId}` | Remover item |
| `PATCH` | `/api/service-orders/{id}/items/{itemId}/status` | Atualizar status do item |

### 7.5 Uso de Peças

| Método | Path | Descrição |
|---|---|---|
| `POST` | `/api/service-orders/{id}/parts` | Adicionar peça (decrementa estoque) |
| `DELETE` | `/api/service-orders/{id}/parts/{usageId}` | Remover peça (restaura estoque) |

**Regra:** Ao adicionar uma peça, verificar se `stockQuantity >= quantidadeSolicitada`. Se não, lançar `BusinessException` com status `422`.

### 7.6 Cálculo Automático de Totais

Recalculado a cada adição/remoção de item ou peça:

```
laborTotal  = Σ (quantity × unitPrice × (1 - discount/100)) por item de serviço
partsTotal  = Σ (quantity × unitPrice) por peça utilizada
subtotal    = laborTotal + partsTotal
discount    = subtotal × discountPercent / 100
totalAmount = subtotal - discount
```

### 7.7 Filtros de Listagem

Query params: `status`, `priority`, `customerId`, `vehicleId`, `mechanicId`, `orderNumber`, `dateFrom`, `dateTo`.

---

## 8. Módulo de Relatórios (`/api/reports`)

Todos os endpoints aceitam `format` query param: `PDF` ou `XLSX` (padrão: `PDF`).

| Endpoint | Filtros | Perfis |
|---|---|---|
| `GET /api/reports/billing` | `dateFrom`, `dateTo` | MANAGER, ADMIN |
| `GET /api/reports/service-orders` | `dateFrom`, `dateTo` | MANAGER, ADMIN |
| `GET /api/reports/services-performed` | `dateFrom`, `dateTo` | MANAGER, ADMIN |
| `GET /api/reports/parts-used` | `dateFrom`, `dateTo` | MANAGER, ADMIN |
| `GET /api/reports/inventory` | — | MANAGER, ADMIN |
| `GET /api/reports/mechanic-productivity` | `dateFrom`, `dateTo` | MANAGER, ADMIN |

**Headers de resposta:** `Content-Type: application/pdf` ou `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`.

---

## 9. Módulo de Usuários (`/api/users`)

### 9.1 Modelo de Dados

| Campo | Tipo | Constraints |
|---|---|---|
| `id` | UUID | PK |
| `name` | String | NotBlank, max 150 |
| `email` | String | Formato e-mail, único |
| `password` | String | min 6 chars (armazenado como BCrypt hash) |
| `role` | Enum | `ADMIN`, `MANAGER`, `RECEPTIONIST`, `MECHANIC` |
| `active` | Boolean | default `true` |

### 9.2 Endpoints

| Método | Path | Perfis | Descrição |
|---|---|---|---|
| `GET` | `/api/users` | ADMIN | Listar usuários |
| `GET` | `/api/users/{id}` | ADMIN | Buscar por ID |
| `POST` | `/api/users` | ADMIN | Criar usuário |
| `PUT` | `/api/users/{id}` | ADMIN | Atualizar usuário |
| `PATCH` | `/api/users/{id}/toggle-active` | ADMIN | Ativar/desativar |

---

## 10. Módulo de Dashboard (`/api/dashboard`)

**Endpoint:** `GET /api/dashboard/summary`  
**Perfis:** Todos

**Response:**
```json
{
  "openOrders": 12,
  "inProgressOrders": 5,
  "completedOrders": 43,
  "deliveredOrders": 120,
  "todayOrders": 3,
  "monthOrders": 45,
  "monthRevenue": 38500.00,
  "lowStockPartsCount": 7,
  "recentOrders": [ ... ]
}
```

---

## 11. Tratamento de Erros

### 11.1 Exceções Customizadas

| Classe | Status HTTP | Uso |
|---|---|---|
| `ResourceNotFoundException` | 404 Not Found | Entidade não encontrada por ID |
| `BusinessException` | 422 Unprocessable Entity | Regra de negócio violada |
| `DuplicateEntryException` | 409 Conflict | Código/CPF/placa já cadastrados |
| `InsufficientStockException` | 422 Unprocessable Entity | Estoque insuficiente para peça |
| `InvalidStatusTransitionException` | 422 Unprocessable Entity | Transição de status inválida |

### 11.2 Formato de Resposta de Erro

Resposta padrão (tratada pelo `GlobalExceptionHandler`):

```json
{
  "timestamp": "2026-03-01T15:00:00",
  "status": 404,
  "error": "Not Found",
  "message": "Cliente com id '123' não encontrado",
  "path": "/api/customers/123"
}
```

Para erros de validação (`@Valid`), adiciona `fieldErrors`:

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

---

## 12. Paginação

Todas as listagens seguem o padrão `Page<T>` do Spring Data:

```json
{
  "content": [ ... ],
  "pageable": {
    "pageNumber": 0,
    "pageSize": 20,
    "sort": { "sorted": true, "orders": [{ "property": "name", "direction": "ASC" }] }
  },
  "totalElements": 150,
  "totalPages": 8,
  "last": false,
  "first": true,
  "numberOfElements": 20
}
```

**Defaults:** `page=0`, `size=20`, `sort=name,asc` (quando aplicável).

---

## 13. Segurança

- JWT enviado no header `Authorization: Bearer <token>`.
- Endpoints públicos: apenas `POST /api/auth/login`.
- Todos os demais endpoints exigem token válido.
- Autorização por perfil via Spring Security (`@PreAuthorize`).
- Senhas armazenadas com BCrypt (strength 12).

---

## 14. Value Objects

Todos os Value Objects são anotados com **`@Embeddable`** (JPA) e embutidos na entidade via **`@Embedded`**, sem tabela própria — seus campos são colunas da tabela da entidade dona.

| VO | Embutido em | Validação |
|---|---|---|
| `Documento` (CPF/CNPJ) | `Customer` | Algoritmo oficial de dígito verificador |
| `Email` | `Customer`, `User` | RFC 5322 básico |
| `Telefone` | `Customer` | 10–11 dígitos numéricos |
| `Placa` | `Vehicle` | Formato `AAA-9999` (antigo) ou `AAA9A99` (Mercosul) |
| `Ano` | `Vehicle` | Entre 1900 e `anoAtual + 1` |
| `Endereco` | `Customer` | Agrupa logradouro, cidade, estado (UF) e CEP |

### Convenções de mapeamento

- O VO em si não define `@Column` com nomes específicos; a entidade usa `@AttributeOverrides` quando necessário para evitar conflito de nome.
- VOs são **imutáveis**: construtores com `@AllArgsConstructor`, sem setters.
- O mapper MapStruct converte o VO para `String` (ou `Integer`) no DTO de response, e cria o VO a partir do valor primitivo no DTO de request.

```java
// Exemplo — Customer.java
@Embedded
private Documento cpfCnpj;

@Embedded
private Email email;

@Embedded
private Endereco endereco;

// Documento.java
@Embeddable
public class Documento {
    @Column(name = "cpf_cnpj", unique = true, nullable = false, length = 14)
    private String value;

    // validação no construtor
    public Documento(String value) {
        if (!isValid(value)) throw new IllegalArgumentException("CPF/CNPJ inválido");
        this.value = value;
    }
}
```

---

## 15. Fora de Escopo (v1.0)

- Integração com gateway de pagamento  
- Notificações SMS/e-mail ao cliente  
- App mobile nativo  
- Integração com fornecedores  
- Módulo financeiro completo  
- Multi-tenancy
