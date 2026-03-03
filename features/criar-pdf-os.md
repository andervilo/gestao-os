# Feature Specification: Criar PDF Ordem de Serviço

## 1. Visão Geral
Esta feature permite que o usuário baixe ou visualize um arquivo PDF contendo todos os detalhes de uma Ordem de Serviço (OS) específica. O botão "Imprimir" já existe no frontend (`service-order-details.component.ts`), bastando implementar a lógica de backend para geração do arquivo e a integração no frontend para download.

## 2. Requisitos Técnicos
De acordo com os documentos de arquitetura do projeto (`architecture.md`, `prd.md`), a biblioteca oficial escolhida para a geração de PDFs no backend Java/Spring Boot é o **iText7**.

### 2.1. Backend (Spring Boot 3)
Devemos expor um endpoint para o download do PDF de uma OS específica:

**Endpoint:**
`GET /api/service-orders/{id}/pdf`

**Permissões:**
Acesso permitido para `ROLE_ADMIN` e `ROLE_USER` que tenham acesso à OS.

**Regras de Negócio / Geração do Dcoumento:**
1. Buscar a OS pelo ID no banco de dados, populando eagerly o Cliente, Veículo, Itens (Serviços) e PartUsages (Peças).
2. Utilizar a biblioteca **iText7** para construir um documento PDF bem formatado.
3. O documento deve conter:
   - Cabeçalho: Nome e logo fictício da Oficina, Título "Ordem de Serviço #<orderNumber>".
   - Dados do Cliente (Nome, CPF/CNPJ, Telefone).
   - Dados do Veículo (Placa, Modelo, Marca, Ano).
   - Tabela de Serviços Prestados (Descrição, Qtd, Preço Unitário, Subtotal).
   - Tabela de Peças Utilizadas (Descrição, Qtd, Preço Unitário, Subtotal).
   - Resumo Financeiro: Total Serviços, Total Peças, Desconto (se houver), e Valor Total.
   - Espaço para assinatura do Cliente e do Mecânico.
4. O Content-Type da resposta deve ser `application/pdf`.

**Dependência Maven (se não existir):**
```xml
<dependency>
    <groupId>com.itextpdf</groupId>
    <artifactId>itext7-core</artifactId>
    <version>7.2.5</version>
    <type>pom</type>
</dependency>
```

### 2.2. Frontend (Angular 19+)
Integrar a chamada no `ServiceOrderService` e associar ao botão existente.

**Service (`service-order.service.ts`):**
Criar o método `downloadPdf(id: string): Observable<Blob>` que faz um GET para a API passando `responseType: 'blob'`.

**Componente (`service-order-details.component.ts`):**
No método `(click)` do botão de impressão:
1. Chamar o serviço `downloadPdf`.
2. Tratar a resposta transformando o Blob em uma URL.
3. Abrir em uma nova aba para visualização e impressão nativa do navegador usando `window.open(url)`.

## 3. Critérios de Aceite
- [ ] O endpoint `/api/service-orders/{id}/pdf` retorna status 200 e um arquivo binário válido (application/pdf).
- [ ] O PDF deve conter todas as informações relevantes da OS de forma legível.
- [ ] Ao clicar no botão "Imprimir" no frontend, a OS não pode ser corrompida, e um PDF deve ser aberto ou baixado.
- [ ] Tratar caso de OS inexistente (404 Not Found) e não possuir estresse na geração (timeout).
