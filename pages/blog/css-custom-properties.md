---
title: CSS Custom Properties Are Underrated
date: 2026-04-10
tags: [css, design]
description: Why CSS variables are the best theming primitive we have, and how to use them well.
author: Enexo
---

## Beyond simple theming

Most people use CSS custom properties for colors and call it a day. But they're
capable of much more than `--color-primary: #3b82f6`.

## Responsive values without media queries

```css
:root {
  --spacing: clamp(1rem, 2.5vw, 2rem);
  --font-size-lg: clamp(1.25rem, 3vw, 2rem);
}

.hero-title {
  font-size: var(--font-size-lg);
  padding: var(--spacing);
}
```

One declaration, fluid across all viewports.

## Scoped component tokens

You can scope variables to components, creating a clean API:

```css
.button {
  --btn-bg: #3b82f6;
  --btn-color: white;
  --btn-radius: 0.5rem;

  background: var(--btn-bg);
  color: var(--btn-color);
  border-radius: var(--btn-radius);
}

/* Override at use site */
.button.danger {
  --btn-bg: #ef4444;
}
```

## Animation-driven variables

Custom properties can be transitioned and used in `calc()`:

```css
.progress-bar {
  --progress: 0;
  width: calc(var(--progress) * 1%);
  transition: width 0.3s ease;
}
```

Set `--progress` from JavaScript and the browser handles the rest.

## Dark mode in 10 lines

```css
:root {
  --bg: #ffffff;
  --text: #111111;
  --surface: #f4f4f5;
}

[data-theme="dark"] {
  --bg: #0f0f0f;
  --text: #f0f0f0;
  --surface: #1c1c1e;
}
```

Flip one attribute on `<html>` and every token updates instantly.
