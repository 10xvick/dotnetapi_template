# C# / .NET Revision Notes (`RAG-1`)

Quick-reference sheet of everything covered so far (with TypeScript/JS comparisons & interview takeaways).

---

## 1. .NET CLI & Ecosystem Basics
- **C#** = Language (like TypeScript/JS) | **.NET** = Runtime (like Node.js) | **ASP.NET Core** = Web Framework (like Express/NestJS).
- `dotnet new webapi -n RagApi -o backend` — creates ASP.NET Core Web API project (`RagApi.csproj` = `package.json`, `Program.cs` = entry point, `launchSettings.json` = dev ports).
- `dotnet run play.cs` — runs a single `.cs` file directly (new in .NET 10, no `.csproj` needed).
- `dotnet watch` — auto-rebuilds & restarts when `.cs` files are saved.
- `dotnet user-secrets` — stores dev secrets (`AI:ApiKey`) in `%APPDATA%\Microsoft\UserSecrets\<UserSecretsId>\secrets.json` outside Git; in AWS Production, `IConfiguration` reads the same keys (`AI__ApiKey`) from Environment Variables / AWS Secrets Manager.
- **OpenAPI / Swagger in .NET 10:** `Microsoft.AspNetCore.OpenApi` generates `/openapi/v1.json` only; add `Swashbuckle.AspNetCore.SwaggerUI` (`/swagger`) or `Scalar.AspNetCore` (`/scalar/v1`) for an interactive UI in `Development`.

---

## 2. Variables, Types & Strings (Lesson 1)
- **`var` in C# != `var` in JS:** Block-scoped like `let`, and **locks the type forever** at compile time (`var x = 5; x = "hi";` fails).
- **String interpolation:** `$"Hello {name}"` (uses `$` + double quotes, not backticks).
- **`Console.WriteLine(...)`:** Does **not** take comma-separated args like `console.log(a, b)` — use `$"..."` interpolation.
- **Random numbers:** `Random.Shared.Next(1, 10)` (int `1..9`) or `Random.Shared.NextDouble()` (`0.0..1.0`).

---

## 3. Collections, `Dictionary` & LINQ (Lesson 2)
- **`List<T>`** (`List<string> names = ["a", "b"];`): C#'s dynamic array. Print items with `string.Join(", ", names)`.
- **`Dictionary<K, V>`:** Key-value map.
  - Reading a missing key (`dict["missing"]`) throws `KeyNotFoundException` — use `dict.TryGetValue(key, out var val)` or `ContainsKey`.
  - Mixed value types: `Dictionary<string, object>` (check/unpack with `if (data["age"] is int age)`).
- **LINQ (C# <-> JS):**
  - `.Where(x => ...)` <-> `.filter(...)`
  - `.Select(x => ...)` <-> `.map(...)`
  - `.FirstOrDefault(x => ...)` <-> `.find(...)`
  - `.Any(...)` / `.All(...)` <-> `.some(...)` / `.every(...)`
  - Call `.ToList()` to materialize lazy LINQ queries.

---

## 4. `class`, `record`, `interface`, Properties & Nullability (Lesson 3)
- **Properties (`{ get; set; }`) vs Raw Fields:**
  - `public string Name { get; set; }` generates a hidden `private` backing field + public `get`/`set` accessors (OOP **Encapsulation**).
  - `.NET` libraries (`JsonSerializer`, EF Core, `[Required]` validation) **only** serialize `{ get; set; }` properties, not raw fields.
  - `private set` = readable outside (`JsonSerializer`), writable only inside the class.
  - `init` = settable only during object creation (`new` / `with`), read-only afterward.
- **`record` vs `class`:**
  - `record` is a `class` with value-based `==` equality, `with` copy expressions (`e with { price = 10 }` <-> JS `{ ...e, price: 10 }`), and read-only `init` properties by default.
  - `record` **can** have a `{ ... }` body for custom defaults/methods (e.g., `public string Tag { get; init; } = Tag ?? "no tag";`).
  - `class` is mutable and compares by memory reference (`==` checks same object unless overridden).
- **`interface`:** Contract of method/property signatures with no implementation (`class UpiPayment : IPayment`), enabling Dependency Injection and swapping implementations cleanly.
- **Nullability:**
  - `string?` allows `null`; `string` does not (`<Nullable>enable</Nullable>`).
  - Always check **`is null` / `is not null`** instead of `== null` (cannot be broken by custom `operator ==` overloading).
  - Fallback operator: `tag ?? "no tag"`.

---

## 5. Memory, Types, `StringBuilder` & Equality (Lesson 4)
- **Reference Types (`class`, `record`) vs Value Types (`struct`, `int`, `bool`, `DateTime`):**
  - **Reference Type (Heap):** `var b = a;` copies the reference — mutating `b` mutates `a`.
  - **Value Type (Stack):** `var b = a;` copies the actual data — mutating `b` leaves `a` untouched.
- **Boxing & Unboxing:**
  - **Boxing:** Wrapping a value type (`int`) into `object` on the Heap (`object x = 25;`).
  - **Unboxing:** Extracting it back (`int n = (int)x;`). Avoid in hot loops by using generics (`List<int>` instead of `List<object>`).
- **`string` Immutability & `StringBuilder`:**
  - `string` is immutable — `+=` in a loop allocates a new string every iteration. Use `StringBuilder` (`using System.Text;`) to mutate one buffer in-place.
- **`Equals` & `GetHashCode`:**
  - `Dictionary` keys and `HashSet<T>` use `GetHashCode()` (bucket lookup) + `Equals()` (exact match).
  - Rule: If `a.Equals(b)` is `true`, `a.GetHashCode() == b.GetHashCode()` **must** be `true`. (`record` auto-generates both from values.)
