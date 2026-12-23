# Day 14: TypeScript

## Run
1. `npm install`
2. `npm start`, then open the address shown (opening index.html directly will not work with modules).

Data is held in memory, so a page refresh clears it.

## Concepts used in the project
- **Interface** (`IEmployee`): the shape of an employee record.
- **Class** (`Employee`, `EmployeeService`): the model and its operations.
- **Access modifiers**: `private` hides the list; `public readonly id` cannot be reassigned.
- **Union types**: `Department` allows four values; `string | null` tracks edit mode.
- **Generics**: `Result<T>` is a reusable response; `el<T>` returns a typed element.
- **Type narrowing**: `result.success` tells the compiler whether `data` exists.
- **Strict mode**: catches null and implicit `any` errors at compile time.
- Queries: `QueryService` raises and resolves employee queries. Charts are built in `main.ts`.
