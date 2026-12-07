# RAG-1 Enterprise Roadmap (Failure-First)

Focused end-to-end build (**.NET 10 / C# + React + PostgreSQL + AWS**):
**C# Internals -> Minimal API -> Break & Earn Enterprise CRUD -> Docker -> AWS CI/CD + IaC + DevSecOps -> PostgreSQL + `pgvector` -> Agentic RAG + Resilience + Auth + Evals + FinOps -> React UI**.

**Rule:** Every enterprise pattern is earned by **building the simple version first, triggering the real failure, and then adding the fix**.

---

## Phase 0: C# / .NET Foundations & Interview Internals (`backend/play.cs`)
- [x] **Lesson 1:** Variables, types (`int`, `string`, `bool`, `var`), string interpolation (`$"..."`), & functions
- [x] **Lesson 2:** `List<T>`, `Dictionary<K, V>`, & LINQ (`.Select`, `.Where`, `.FirstOrDefault`)
- [x] **Lesson 3:** `class` vs `record`, `interface`, & nullability (`?`, `is null`, `??`, `init`)
- [x] **Lesson 4:** Memory & types (`class` vs `struct` vs `record`, Stack vs Heap, Boxing, `string` immutability & `StringBuilder`, `Equals` & `GetHashCode`)
- [ ] **Lesson 5:** OOP, modifiers & control flow (`public`/`private`/`protected`/`internal`, `abstract` vs `interface`, `virtual`/`override`, `static`, `enum`, `switch` expressions, `out`/`ref`)
- [ ] **Lesson 6:** Generics (`<T>`), Delegates (`Func<T>`, `Action<T>`), Extension Methods, & `IEnumerable<T>` vs `IQueryable<T>` (deferred execution)
- [ ] **Lesson 7:** `async`/`await`, `Task` vs `ValueTask`, `IAsyncEnumerable<T>`, `.Result` deadlocks, `HttpClient`, `try/catch`, `CancellationToken`, & `IDisposable` (`using` / GC Gen 0-2)

## Phase 1: Minimal API -> Earning Enterprise CRUD (`backend/` — In-Memory)
- [x] **Lab 1 (Minimal):** `dotnet new webapi -n RagApi -o backend` — configure `appsettings.Development.json` & `dotnet user-secrets`, and build a raw `List` CRUD in `Program.cs` only (zero extra folders)
- [x] **Break 1 (Bad Input):** Send empty/invalid JSON -> see junk data saved -> **Earn `Models/DocumentItem.cs` & `Dtos/DocumentDtos.cs`** (`record`, `[Required]`, `[MinLength]`) + pagination (`?page=1&pageSize=20`)
- [x] **Break 2 (Ugly Crashes):** Trigger an unhandled exception -> see stack trace leak -> **Earn `ILogger` & Global `IExceptionHandler`**
- [ ] **Break 3 (Spaghetti & Manual Testing):** `Program.cs` gets bloated -> **Earn `Services/` (`IDocumentService` + `DocumentService` via DI), Options Pattern (`IOptions<T>` + `ValidateOnStart()`), `Controllers/DocumentsController.cs`, `GET /health`, & `RagApi.Tests`** (xUnit unit tests with `Moq`/`NSubstitute` + `WebApplicationFactory<Program>` integration tests)

## Phase 2: Docker ("Works on My Machine" -> Container)
- [ ] **Break:** App depends on local PC setup -> **Earn Multi-Stage `backend/Dockerfile`** (`sdk:10.0` build -> `aspnet:10.0` runtime), explicit `ASPNETCORE_HTTP_PORTS=8080`, **non-root `USER app`**, & `backend/.dockerignore`
- [ ] Build and run container locally (`docker build`, `docker run -p 8080:8080`)

## Phase 3: GitHub + AWS CI/CD + IaC + DevSecOps (Go Live)
- [ ] Initialize Git commits & push repo to GitHub (`gh`)
- [ ] Add Infrastructure as Code (`infra/` via Terraform) for **Amazon ECR**, **AWS App Runner**, & **GitHub -> AWS OIDC Federation** (short-lived IAM roles, zero static AWS keys)
- [ ] Create GitHub Actions workflow (`.github/workflows/deploy-backend.yml`):
  - **Code Quality & SAST:** `dotnet format --verify-no-changes`, `eslint`, **CodeQL / SonarCloud**, & secret scanning (**Gitleaks**)
  - **Dependency CVE Scan (SCA):** `dotnet list package --vulnerable --include-transitive` & `npm audit --audit-level=high`
  - **Tests:** Run `dotnet test`
  - **Container CVE Scan & Deploy:** `docker build` -> **Trivy** image scan -> push to **Amazon ECR** (with ECR scanning) -> deploy **AWS App Runner**
- [ ] Verify live HTTPS URL (`GET /health` & `/api/documents`)

## Phase 4: PostgreSQL + `pgvector` (Earning Persistence & DI Lifetimes)
- [ ] **Break 1 (Data Loss on Restart):** Restart container -> all data vanishes -> **Earn PostgreSQL + `pgvector`**:
  - Add `docker-compose.yml` for local **Backend + PostgreSQL (`pgvector`)**
  - Install `Npgsql.EntityFrameworkCore.PostgreSQL` & `Pgvector.EntityFrameworkCore`
  - Add EF Core `RagDbContext`, migrations, **HNSW vector index**, **DB Transactions (`BeginTransactionAsync`)**, & **Concurrency / Thread-Safety** (`lock` / `ConcurrentDictionary` / optimistic concurrency) for parallel writes
- [ ] **Break 2 (DI Trap):** Inject `Scoped` `RagDbContext` into `Singleton` `DocumentService` -> watch .NET crash -> **Earn DI Lifetimes (`Singleton` -> `Scoped`)**
- [ ] **Break 3 (Slow Reads & N+1):** Repeated queries hit DB -> **Earn `AsNoTracking()`**, N+1-free projections, & **`IMemoryCache` (or Redis) + cache invalidation on update/delete**
- [ ] Define **AWS RDS PostgreSQL (`pgvector`)** + **App Runner VPC Connector** in `infra/` and wire connection string via AWS Secrets Manager
- [ ] Push to `main` and watch CI/CD auto-deploy

## Phase 5: Agentic RAG Engine, Resilience, Auth, FinOps & Evals
- [ ] **Break 1 (Token Limit & Hallucinations):** Stuffing full PDFs fails -> **Earn RAG Engine**:
  - Add `DocumentChunks` table (with `vector` + `tsvector` columns) in PostgreSQL
  - Upgrade `POST /api/documents` to accept PDF/TXT uploads (`PdfPig` + file size guards), chunk text, and generate local embeddings (`SmartComponents.LocalEmbeddings`) — offloaded via `BackgroundService` / `Channel<T>`
  - Add `POST /api/chat` with **Hybrid Search** (`pgvector` + keyword), **similarity threshold / "I don't know" fallback**, **Agentic tool-calling** (`search_documents` tool), grounded citations, & `IAsyncEnumerable<T>` SSE streaming
- [ ] **Break 2 (Flaky Upstream):** Simulate slow/failing LLM API -> **Earn `Microsoft.Extensions.Http.Resilience` (Polly retries/timeouts/circuit breaker) & `CancellationToken` propagation**
- [ ] **Break 3 (Open Endpoint Abuse):** Anyone can drain AI credits -> **Earn Rate Limiting, Prompt-Injection Guards, & JWT Bearer Auth**
- [ ] **Break 4 (Blind Cost & Quality):**
  - Add **FinOps & Observability**: Custom Middleware (correlation ID / request timing), capture `prompt_tokens`, `completion_tokens`, latency, and estimated `$` cost per request in Postgres + OpenTelemetry instrumentation
  - Add **RAG Evaluations**: golden Q&A test set in `RagApi.Tests` measuring retrieval hit-rate & faithfulness
- [ ] Push to `main` and verify live RAG endpoints

## Phase 6: React Frontend Integration & Docs
- [ ] Wire `frontend/` to live backend URL (remove `VITE_AI_API_KEY`; add JWT login/token flow; keep chat history local in `Dexie`/IndexedDB)
- [ ] Add document upload/delete panel, grounded citation display, **Stop Generation (`AbortController`)** button, & token/cost readout
- [ ] Add `docs/ARCHITECTURE.md` (ER, Sequence, and Data-Flow Mermaid diagrams + technical spec)
- [ ] Deploy `frontend/` (S3 + CloudFront / Amplify / Vercel)
