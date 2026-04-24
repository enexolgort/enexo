---
title: TypeScript Tips I Use Every Day
date: 2026-04-18
tags: [typescript, dx]
description: A handful of TypeScript patterns that have genuinely improved my day-to-day code.
author: Enexo
---

## 1. Discriminated unions beat boolean flags

Instead of piling booleans onto a type, model state explicitly:

```typescript
// ❌ Confusing — what's valid when isLoading is true?
interface State {
  isLoading: boolean;
  data: string | null;
  error: string | null;
}

// ✅ Each variant is self-contained
type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: string }
  | { status: "error"; error: string };
```

The compiler now tells you when you've missed a case in a `switch`.

## 2. `satisfies` for safer object literals

`satisfies` validates a value against a type without widening it:

```typescript
const palette = {
  red: [255, 0, 0],
  green: "#00ff00",
} satisfies Record<string, string | number[]>;

// palette.red is number[], not string | number[]
palette.red.map(channel => channel / 255);
```

## 3. Template literal types

Generate string union types from other unions:

```typescript
type Route = "home" | "blog" | "about";
type ApiRoute = `/api/${Route}`;
// "/api/home" | "/api/blog" | "/api/about"
```

## 4. `infer` for extracting types

Pull types out of generics:

```typescript
type UnwrapPromise<T> = T extends Promise<infer U> ? U : T;

type Result = UnwrapPromise<Promise<string>>; // string
```

## 5. Const assertions for narrow literal types

```typescript
const CONFIG = {
  endpoint: "https://api.example.com",
  timeout: 3000,
} as const;

// CONFIG.endpoint is "https://api.example.com", not string
```

These small habits compound — your IDE catches more bugs, refactors become safer,
and code becomes more self-documenting.
