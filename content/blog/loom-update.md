---
title: ClickHouse Loom Evaluation — An Update
subtitle: "From evaluation to iteration"
date: 2026-12-17
description: "A review of the Loom team's response to the initial evaluation, covering technical improvements, resolved issues, architectural clarifications and their implications for the project."
tags: [ClickHouse, Loom, Codex, Claude Code, Human–AI Collaboration]
draft: true
---

**Update — 17 December 2026**

I submitted this evaluation to the Loom team at 14:34 on Tuesday, 15 December. The response deserves some recognition, both for its speed and its substance.

## Changes made following submission

Within three and a half hours, the team had reproduced two of the issues I'd encountered and merged changes addressing both:

- [#4269](https://github.com/ClickHouse/loom/pull/4269) — Corrected the dashboard filtering bug that prevented captured memories from appearing.
- [#4268](https://github.com/ClickHouse/loom/pull/4268) — Improved diagnostics and documented the recovery procedure when changing embedding providers.

## Improvements since the evaluated revision**

Several other findings had already been addressed upstream:

- Memories now record whether knowledge originated from the human or agent, and distinguish proposed options from agreed decisions. Captured memories can also be held for developer review before being saved ([#3398](https://github.com/ClickHouse/loom/pull/3398), [#3744](https://github.com/ClickHouse/loom/pull/3744), [#3634](https://github.com/ClickHouse/loom/pull/3634)).
- The ClickHouse migration compatibility issue has been resolved, startup diagnostics improved, and CI coverage extended to test the oldest supported ClickHouse release ([#3147](https://github.com/ClickHouse/loom/pull/3147), [#3448](https://github.com/ClickHouse/loom/pull/3448), [#3434](https://github.com/ClickHouse/loom/pull/3434)).

## Architectural and product clarifications

The response also clarified several aspects of Loom's existing design and roadmap:

- Developer attribution is intentionally handled through session ownership and `scope:person` tags rather than `user_id`. Improvements to the documentation are planned.
- Loom Lite's availability is currently dependent on the publication of chdb-core 26.11.2 to PyPI.
- The relationship between private and organisational knowledge, and the progression from individual to team adoption, are already being explored ([#1232](https://github.com/ClickHouse/loom/issues/1232), [#1185](https://github.com/ClickHouse/loom/issues/1185), [#2146](https://github.com/ClickHouse/loom/issues/2146)).

## Broader product direction

Perhaps most encouragingly, three of the broader collaboration requirements discussed in the evaluation are now tracked as public issues:

- [#4253](https://github.com/ClickHouse/loom/issues/4253) — Making important knowledge durable during an ongoing session.
- [#4254](https://github.com/ClickHouse/loom/issues/4254) — Representing ongoing work independently of Git branches.
- [#4257](https://github.com/ClickHouse/loom/issues/4257) — Representing requirements, hypotheses and experiments as linked knowledge, with mechanisms for identifying dependent knowledge when a premise is refuted.

Mohammad Lareb Zafar also confirmed that supporting both sustained human–AI collaboration and autonomous agent workflows is an explicit goal for Loom.

## Closing thoughts

It's rare to see this combination of development velocity, receptiveness to external feedback and willingness to engage with fundamental questions about product design. Credit to Lareb and the Loom team.

I've deliberately retained the original evaluation below. It reflects the product as I tested it, whilst this update reflects subsequent developments and clarifications. The merged changes are available on `main`, not necessarily in a tagged release, and I have not yet independently retested them.
