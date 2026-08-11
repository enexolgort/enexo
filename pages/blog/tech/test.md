---
title: "Testing the Workflow Embed"
date: 2026-08-11
tags: [meta, test]
category: tech
description: "A quick test post to check that the ::workflow[] embed renders correctly."
author: Enexo
---

## Basic embed

Just the id, default height:

::workflow[test-wkf]

Click a node to see its details, drag to pan, scroll to zoom.

## Custom height

Same workflow, shorter canvas:

::workflow[test-wkf2]

## A second workflow

::workflow[lead-enrichment]

## Missing id

This should render a friendly "not found" message instead of crashing:

::workflow[does-not-exist]

## Surrounding content still works

Regular **markdown**, `inline code`, and

```ts
const ok = true;
```

should render normally right before and after an embed, with no layout breakage.

::workflow[order-processing]

End of test.
