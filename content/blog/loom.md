---
title: ClickHouse Loom Evaluation
subtitle: "A context plane for coding agents"
date: 2026-12-16
description: "ClickHouse Loom is an open-source, self-hosted memory server that a team's coding agents share: memory linked to code, a code index, document search, decision records, and run history.\n\n "
tags: [ClickHouse, Codex, ClaudeCode]
draft: false
---

One of the things I've become increasingly interested in whilst working with AI coding agents is how we move beyond their effectiveness at individual tasks towards something resembling sustained intellectual collaboration.

Coding agents have become remarkably good at writing software. They're considerably less good at building on the knowledge we acquire together whilst developing it. Conversations end, context gets compacted, agents change, and much of the intellectual work that went into arriving at a solution is lost.

So when I came across [Loom](https://github.com/ClickHouse/loom), ClickHouse's open-source memory server for coding agents, it immediately caught my attention. Persistent, self-hosted knowledge, shared across agents and linked to the codebase, sounded rather close to something I'd been looking for.

Following some conversations with the Loom team, I was invited to evaluate the product against my use cases and provide feedback.

What started as a relatively straightforward exercise in getting Loom running and using it on a small development project turned into a much more interesting investigation into the nature of knowledge, the distinction between autonomous agents and human–AI collaboration, and what infrastructure might be required to support both.

The following is a lightly adapted version of the feedback I submitted to the team.


# ClickHouse Loom — Initial Product and Technical Feedback

> **Update — 17 December 2026
Since publishing this article, the Loom team has responded to much of the feedback, with several of the issues raised already addressed. I've documented their response, the progress made and the implications for my >> original evaluation in a follow-up article.


## Executive summary

Loom is a promising product. My initial evaluation, however, raised questions about its alignment with my interest in improving sustained human–AI collaboration throughout software development. Its documentation, Claude Code and Codex integrations, and positioning towards coding agents had led me to anticipate closer alignment with my use cases.

Investigating Loom's origins revealed a compelling proposition for autonomous agents undertaking recurring engineering tasks (AutoAI). In workloads such as GroeneAI, agents are the principal producers and intended consumers of accumulated engineering knowledge. Lessons from previous executions can inform subsequent tasks, while links to the codebase help identify knowledge that may need review as the implementation changes.

Sustained human–AI collaboration (HuAI) has additional requirements. Both humans and agents produce and consume knowledge as their understanding of the problem, product, constraints and solutions evolves. My working hypothesis is that some of the apparent misalignment reflects the challenges of extending a system shaped by the former use case to the wider development activities of the latter. These activities are complementary, not mutually exclusive.

The evaluation confirmed automatic extraction of useful development knowledge, but also raised questions about its fidelity to original requirements, availability during ongoing work, developer attribution and the boundaries of a collaboration. Loom's approach to provenance, code-linked knowledge and correction offers promising foundations for addressing these requirements. I also encountered concrete setup, configuration and dashboard issues. Minimising adoption friction is particularly important for a product whose benefits may only become apparent as knowledge accumulates.

### Scope and basis of the evaluation

Feedback was sought on how Loom fits my use cases and what improvements would enhance my experience. My initial evaluation on 12–13 December 2026 comprised source installation and configuration, a small but typical development exercise using Codex, inspection of the resulting memories, and investigation of the dashboard and API. I subsequently examined Loom's source, documentation, history and originating workloads. The evaluated server was Loom 1.4.1 at commit 2a8588bb2, with Codex plugin 1.2.232.

The initial work invalidated my assumption that alignment could be taken for granted, prompting this investigation before committing to sustained usage. I have not yet measured cross-session recall, collaborative effectiveness, productivity or net cost savings. Later upstream changes are identified separately from the evaluated revision.

References to positioning and product direction reflect my interpretation of public materials and development history, not a confirmed account of the team's strategy. Observed defects, documented mechanisms and architectural hypotheses should be read as distinct kinds of finding.

## 1. My use case

My interest is in improving sustained human–AI collaboration across software development, not just software implementation. In addition to producing working software, this includes exploring the problem domain, refining product understanding, assessing problem–solution fit, investigating business and market constraints, and iteratively designing, implementing and evaluating solutions. These activities influence one another: implementation may reveal a flaw in the requirements, just as commercial considerations may change a technical decision.

I am also investigating how to improve the collaboration itself: its methods, division of responsibilities, and the capabilities acquired by both participants. Coding agents are already remarkably capable at executing discrete tasks. My interest is in how human and AI participants can build on their combined intellectual work over time, including across activities, sessions, agents, models and projects.

Examples of knowledge and artefacts that arise from and inform this work include:

- Evolving understanding of the problem, product and market.
- Engineering decisions, their rationale, and business and technical constraints.
- Questions, hypotheses, investigations, experiments and abandoned approaches.
- Developer preferences, working practices and lessons learned.

These are not simply outputs to be stored. A hypothesis guides an investigation; its outcome may invalidate an assumption and change a requirement or decision. Preserving the relationships between such elements, their provenance and their evolving validity is as important as retrieving their contents.

Existing ontological work on scientific and mathematical knowledge may offer useful insights into these concepts and relationships. I am exploring its relevance to collaborative software development, without assuming that a formal ontology or any particular representation is the right implementation.

Loom's semantic and working memory, conversation capture, knowledge management and coding-agent integrations were particularly interesting in this context. The objective is not memory for its own sake, but more effective collaboration throughout the development process.

## 2. Understanding Loom

During the evaluation, questions about the scope and behaviour of Loom's memory mechanisms prompted an investigation into its origins.

ClickHouse's account of Loom identifies GroeneAI, its autonomous contributor to ClickHouse, as a motivating workload. Nerve provides the persistent agent runtime, with mechanisms for task execution and immediate work continuity. Its memory documentation describes a file-based layer for current work and a semantic memory layer that can use Loom as its backend. Loom was also used by ClickGap, an autonomous QA system.

These workloads illustrate why Loom's proposition is compelling. An agent repeatedly investigating correctness issues, flaky tests and query performance in a mature codebase can benefit from lessons acquired during earlier investigations. Linking knowledge to files and symbols allows it to be retrieved in context and flagged when the associated code changes, reducing the need to rediscover it.

I distinguish two forms of activity within software development:

- **AutoAI:** repeated execution of an established task definition. The inputs and findings change, but the objective recurs. In the originating workload as I understand it, agents principally acquire knowledge for use by subsequent agents or runs, including semantic metadata about the codebase and lessons about task execution.
- **HuAI:** sustained collaboration in which humans and agents develop knowledge together and the objectives themselves may evolve. Its knowledge includes implementation facts, but also requirements, rationale, competing hypotheses and understanding of the product and problem domain. Both humans and agents are intended consumers.

This is not a distinction between agent tools, nor between tasks performed with or without human supervision. A human–AI collaboration may identify a recurring task that can be delegated to AutoAI; findings from subsequent executions may then inform the collaboration. The two activities can reinforce one another.

The original workload offers a plausible explanation for some of Loom's design choices, particularly its emphasis on reusable, code-linked engineering knowledge. But the earliest public revision I examined already included coding-agent plugins, personal deployment and working memory. It would be premature to infer the sequence of internal architectural decisions or attribute the defects encountered during evaluation to product generalisation.

The question is how far the mechanisms serving the originating workload also support collaborative development, and where additional requirements arise.

## 3. Key findings

### Identity and knowledge scoping

After the initial development exercise with Codex, I checked the dashboard to see what knowledge Loom had captured. It showed no memories, despite six having been successfully extracted. The underlying query incorrectly restricted results to the default user and session identities. Correcting the filter predicates resolved the issue.

Investigating the defect prompted a broader question about developer identity.

The extracted memories carried a `session_id`, but `user_id` retained its default value because neither the Codex nor the Claude Code plugin populates it during automatic memory extraction. Whilst authentication and actor attribution are separate mechanisms, it was unclear how knowledge was intended to be associated with the individual developer.

In my use case, knowledge needs to follow the developer across agents and sessions, or be scoped to an ongoing collaboration. How is this intended to work in Loom?

### Memory capture and availability

The six memories extracted from the initial CSV inspection utility exercise were encouraging. They captured several accurate requirements and implementation facts, including the input format, missing-value handling and assumption of well-formed rows, without explicit memory writes by the developer.

There were also revealing limitations in this small sample. Two memories overlapped on the configurable null marker. The technology-stack memory omitted the original performance priority, while the worker-memory entry described how memory usage depended on the resulting implementation more clearly than it preserved the requirement to minimise per-worker memory consumption. Requirements and rationale may remain valid even if the implementation changes. This illustrates why the distinction between knowledge about software and knowledge acquired during its development matters.

The rows were recorded with confidence 1.0 and no verification; their source-role tags did not distinguish the contributions of the human and agent at a useful level of granularity. I would be interested in how requirements, agent proposals, agreed decisions and their evidence are distinguished in the intended extraction and review workflow. These observations concern six rows, not a measured extraction error rate.

Availability is a separate concern. The recorded validity and creation timestamps differed by approximately 37–60 minutes. The default extraction policy checks elapsed time (30 minutes, with at least two new turns) or volume (40 new turns) at agent Stop events, with additional PreCompact and SessionEnd triggers. The elapsed-time rule is not a periodic scheduler. These observations do not measure end-to-end delivery latency to another agent, and I have not tested fresh-session recall.

For an agent revisiting a recurring problem, eventual extraction may suffice. Within an ongoing collaboration, a newly agreed requirement, invalidated assumption or decision may be essential to the next activity, including while the originating session remains open. Its importance is not necessarily proportional to elapsed time or the number of turns.

I recognise the inference cost of more frequent extraction. A meaningful checkpoint, whether explicit or triggered by significant progress, could help make important knowledge available when it is needed. Working memory and session briefs already provide distinct mechanisms for carrying context forward; I would like to understand how they are intended to complement durable extraction in this workflow, rather than assume extraction alone must provide continuity.

### Tasks, sessions and collaborations

The generated session brief from my exercise used the project and Git branch as its default identity. This is a useful approximation of a continuing implementation task: the documented behaviour allows multiple sessions on the same branch to update one brief.

However, a developer may be implementing a change whilst separately investigating a product or technical question that requires no changes to that branch. Investigating a production regression may instead require comparing release, main and feature branches. Neither example requires mixing unrelated implementation changes.

A Git branch represents the state of an implementation. It does not necessarily represent the state of the intellectual work being undertaken.

An ongoing collaboration can encompass multiple tasks, investigations, branches, repositories and sessions. Conversely, multiple independent collaborations can occur within the same implementation context. The default brief identity therefore raises a question about how to represent ongoing work and explicitly continue or separate it. I did not reproduce conflation of briefs from multiple independent activities, and the finding concerns this particular mechanism rather than all Loom memory.

### Developer knowledge discovery and canonical organisational knowledge

Developers routinely explore incomplete ideas, challenge assumptions and pursue approaches that may ultimately fail. Retaining this exploratory knowledge privately can improve subsequent collaboration, but making it automatically available to an organisation presents different requirements: privacy, attribution, distinction between hypotheses and accepted findings, reconciliation of contradictory conclusions, and correction as understanding evolves.

An organisational knowledge store should be more than an aggregation of individual memories. Selected contributions could be reviewed, reconciled and maintained with appropriate provenance. Canonical knowledge need not be immutable or unquestionable: the system should accommodate new evidence and legitimate challenges without suppressing exploration.

Loom's conflict detection, provenance and correction mechanisms, together with its knowledge-factory roadmap (#1232), are particularly relevant here. They provide a promising starting point for investigating how developer-acquired knowledge could become shared organisational knowledge. I have not evaluated the complete publication or correction workflow.

The two contexts may warrant different capture frequency, privacy, retention and validation policies. A personal store with selective contributions to a shared organisational instance is one possible approach, not an assumption that Loom currently supports it or that separate deployments are necessary.

### Installation, deployment and onboarding

My source-based evaluation required more effort than expected to reach a working configuration and verify memory capture. I did not systematically compare the supported installation routes, so this should not be read as a finding about how long the release installer normally takes.

Some concrete observations may be useful independently of the use-case alignment:

- The distinction between release installation and building the checkout was not immediately clear. Following the Compose instructions in the wrong context could pull a published image rather than build the local source. A short, linear source-development quickstart would help.
- Moving from simulated embedding providers to real OpenAI configuration by changing the environment resulted in deployment configuration drift and an absent background-worker lease. Clearer guidance for applying configuration changes and recovering from inconsistency would improve the experience.
- ClickHouse 26.11.18.10, selected by the moving development image tag, failed at migration 032 because of restrictions on enabling block-number and offset columns. Pinning 26.11.14.9 recovered the original evaluation stack, which passed readiness and memory write/read/synthesis smoke tests. A validated engine pin for normal source development, separate latest-version testing, and prompt reporting of fatal startup failures would improve reproducibility. I did not certify broader version compatibility.

The migration failure was also encountered by the packaged quickstart upstream (#3140). Merged PRs #3147, #3170 and #3448 respectively address migration compatibility, unnecessary polling and failure diagnostics. I have not independently retested these upstream changes.

The adoption issue is particularly important in a competitive market. A knowledge system's value may emerge only after repeated use. A thirty-second setup, for example, invites experimentation; an investment of two hours creates an expectation of immediate return and risks premature abandonment. These are illustrative scenarios, not measured installation times. Minimising the cost of discovering value matters as much as technically simplifying installation.

Loom Lite is therefore interesting for two reasons. Its design runs the same server, operations, stores and migrations against embedded chDB, with the existing HTTP and MCP interfaces. It offers a local, single-user deployment without a separate database server or Docker. At the evaluated revision its package and source installation depended on a chdb-core release that was not yet available, so I did not evaluate it directly.

Beyond adoption, Lite raises the possibility of complementary personal and organisational deployments. I did not establish an intended mechanism for exchanging knowledge between them. Whether developers move from Lite to a shared server or continue to use both, selectively contributing knowledge, could be a significant product decision.

### Product positioning and documentation

Loom's extensive documentation covers code intelligence, semantic memory, conversations, working state, tasks, organisational knowledge, governance and application-level memory. The individual capabilities are generally understandable; it was harder to establish how they fit together to serve a developer's workflow.

The README changed on 7 December from shared memory, document search and code intelligence for AI agents to memory linked to code for coding agents (#2365). Later documentation explicitly describes decision records, run history, documents and local-server use (#3871). These changes establish an evolution in messaging and documented scope, not a confirmed change in strategy or evidence that all the described functionality shipped in those changes.

A clearer explanation of the primary use cases, how the capabilities support them, and the intended path from individual to team adoption would help prospective users assess fit and reach a working configuration. This seems especially valuable given the breadth of Loom's capabilities and the gradual nature of its benefits.

## 4. Positive observations

The initial extraction results establish that Loom can automatically retain meaningful development knowledge in my small practical exercise. The precision of several extracted requirements was encouraging, even though their subsequent recall and usefulness remain to be evaluated.

More broadly, linking engineering knowledge to code, flagging potentially stale knowledge, providing provenance and correction mechanisms, and sharing knowledge across agents are compelling foundations. The ability to self-host and retain control of that knowledge matters to both individuals and organisations.

I see considerable potential in applying these foundations to the broader collaborative work involved in software development, particularly when knowledge can be contributed by and made useful to both humans and AI.

## 5. Questions

My primary question is whether improving sustained human–AI collaboration throughout software development is an explicit part of Loom's intended product direction, alongside improving the effectiveness of agents through shared engineering knowledge.

The following would help establish how closely my use case aligns:

- **Product direction and integrations:** What is Loom's primary value proposition today? Does the change in README positioning reflect a change in product direction or a clearer expression of an existing proposition? How do Loom, Nerve and GroeneAI relate, and what role are the Claude Code and Codex integrations intended to play?
- **Scope and evolution of knowledge:** How do you envisage humans and agents as producers and consumers of knowledge beyond code, including product requirements, business constraints and rationale? How should the validity of that knowledge be maintained as understanding changes?
- **Identity and collaboration:** How should individual developers and ongoing collaborations be represented independently of a particular coding agent, session, task or branch?
- **Capture and continuity:** How are important discoveries and decisions intended to become available during an ongoing collaboration, rather than only for subsequent task executions? How do working memory, briefs and durable extraction fit together?
- **Personal and organisational knowledge:** Is selective contribution, reconciliation and validation of exploratory knowledge across privacy boundaries an intended workflow?
- **Individual adoption and Lite:** Are local and organisational deployments intended as alternatives or complementary instances? Is knowledge exchange between them envisaged?

## 6. Closing thoughts

My intention is not to prescribe what Loom should become. I would be interested in comparing notes on the use cases, understanding which requirements already have a supported approach, and establishing whether the remaining questions align with the team's plans.

I have retained detailed technical findings, reproduction steps, source-code analysis and historical research separately and would be happy to discuss them or pursue a more sustained evaluation once the intended workflow is clearer.

## References

### Evaluation baseline

- Loom 1.4.1, evaluated server commit 2a8588bb2d63164217ee7adedd7c16463096ec37: https://github.com/ClickHouse/loom/commit/2a8588bb2d63164217ee7adedd7c16463096ec37

- Identity model at evaluated revision: https://github.com/ClickHouse/loom/blob/2a8588bb2/server/memory/api/models_common.py

- Session-memory capture path at evaluated revision: https://github.com/ClickHouse/loom/blob/2a8588bb2/integrations/claude-code-plugin/lib/session-memory.mjs

### Originating workloads and runtime

- ClickHouse, 29 October 2026, Meet GroeneAI: https://clickhouse.com/blog/meet-groeneai-our-autonomous-contributor-to-clickhouse

- ClickHouse, 13 November 2026, Introducing Loom: https://clickhouse.com/blog/introducing-loom-agent-memory-that-keeps-up-with-your-code

- ClickHouse, 25 August 2026, ClickGap autonomous QA: https://clickhouse.com/blog/clickgap-autonomous-qa-for-clickhouse

- Nerve memory documentation (main, inspected 15 December 2026): https://github.com/ClickHouse/nerve/blob/main/docs/memory.md

### Capture and retrieval at the evaluated revision

- Frontend list predicates: https://github.com/ClickHouse/loom/blob/2a8588bb2/frontend/src/api/memory.ts#L52-L59

- Server identity predicates: https://github.com/ClickHouse/loom/blob/2a8588bb2/server/memory/store/reads.py#L1438-L1449

- Codex session-memory hook: https://github.com/ClickHouse/loom/blob/2a8588bb2/integrations/codex-plugin/hooks/loom-session-memory.mjs

- PR #2273, windowed extraction: https://github.com/ClickHouse/loom/pull/2273

- Session brief identity: https://github.com/ClickHouse/loom/blob/2a8588bb2/server/memory/domain/session_brief.py#L226-L236

### Positioning and scope

- Earlier README (commit 5b30479c012de95503a1b70f6155753840cce591): https://github.com/ClickHouse/loom/blob/5b30479c012de95503a1b70f6155753840cce591/README.md

- PR #503, README capability wording, merged 11 November 2026 (6f1dc26b8ed3577a34785515b2c1884c7efb7256): https://github.com/ClickHouse/loom/pull/503

- PR #2365, README opening reoriented towards code-linked memory for coding agents, merged 7 December 2026 (ad6376666be1ff8912f40c7c0bc36a6340314c4f): https://github.com/ClickHouse/loom/pull/2365

- PR #3871, broader descriptions of documented use cases, merged 14 December 2026 (2b68ea4ee6aba521f416231eacfa0283e736ea61). Documentation change, subsequent to the evaluated revision: https://github.com/ClickHouse/loom/pull/3871

- Issue #1232, knowledge factory roadmap: https://github.com/ClickHouse/loom/issues/1232

### Installation and migration findings

- Issue #3140, packaged Docker quickstart failure: https://github.com/ClickHouse/loom/issues/3140

- PR #3147, migration compatibility fix for block-number column settings, merged 10 December 2026 (b6cd57f82190a5afcf69fa567058ff9e0165198a): https://github.com/ClickHouse/loom/pull/3147

- PR #3170, reduced unnecessary migration polling, merged 10 December 2026 (7b0d0be99057777556ebd276e6377759f4dea2ab): https://github.com/ClickHouse/loom/pull/3170

- PR #3448, improved boot migration failure diagnostics, merged 12 December 2026 (d2e3e82dd14a765811f075bcf3533939ad678f31): https://github.com/ClickHouse/loom/pull/3448

### Loom Lite

- PR #2854, single-user Loom server on embedded chDB, merged 9 December 2026 (1b4ecd18dd884abe3ad29072ca91eb499cfbf5d4): https://github.com/ClickHouse/loom/pull/2854

- Loom Lite architecture documentation at the evaluated revision: https://github.com/ClickHouse/loom/blob/2a8588bb2/docs/architecture/loom-lite.md
