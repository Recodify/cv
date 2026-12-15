---
title: The Day OpenAI Threw it All Away 
subtitle: "from ubitious substrate to metered utility"
date: 2026-12-15
description: " OpenAI is rolling out a shared usage model in which advanced ChatGPT usage and Codex draw from the same allowance. OpenAI want to be THE substrate upon which work is done, why teach us to ration it?? \n\nToday I opened Codex to do some work. One prompt later? I had hit my usage limit, but the thing that had consumed the allowance wasn't Codex. It was ChatGPT..."
tags: [OpenAI, ChatGPT]
draft: false
---

# The Day OpenAI threw it away 

##  OpenAI wants to be a substrate. So why is it teaching me to ration it?

Today I opened Codex to do some work. One prompt later? I had hit my usage limit, but the thing that had consumed the allowance wasn't Codex. It was ChatGPT.

OpenAI is rolling out a [shared usage model](https://help.openai.com/en/articles/20001733-bringing-chat-and-work-together-in-chatgpt) in which advanced ChatGPT usage and Codex draw from the same allowance. Instant text chat remains effectively outside that pool, but higher reasoning and advanced models consume the same finite resource I later rely on for coding. I discovered the practical consequence in exactly the wrong direction: I had spent compute while thinking, then found I had less available when I came to do the work.

This isn't an argument that £20 a month should buy unlimited access to expensive models. Compute costs money. Reasoning models cost more of it, coding agents can consume an extraordinary amount of it, and some form of metering is inevitable. The problem is not that OpenAI has limits. The problem is what it has chosen to make compete.

Over the past year, my relationship with AI has changed quite a lot. I no longer think of ChatGPT as a destination where I occasionally ask questions. It has become part of the substrate beneath a large amount of what I do. I use it to investigate problems, challenge assumptions, compare approaches, understand unfamiliar areas, analyse failures and decide what I actually want to build. Codex then becomes the place where much of that thinking turns into software.

Those are not alternative workloads. They are consecutive stages of the same one: explore, understand, design, implement, test, review, iterate. The better ChatGPT is at the first half of that loop, the more likely I am to use Codex for the second.

That is why the new accounting feels so strange.

## From tool to substrate

A tool remains visible. You decide when to use it, perform a task, get a result and leave. Infrastructure is different. The more successful it becomes, the less you think about it. You do not budget today's network connection between email and browsing, or decide whether compiling some code is worth using electricity you might need later to turn the lights on. Infrastructure succeeds when you can build assumptions on top of its availability.

OpenAI's product direction increasingly seems to recognise this. ChatGPT is accumulating persistent context and richer collaborative state. Work brings longer-running agentic tasks into the same environment. Pages make outputs less transient. Dots push towards agents that can retain responsibility and continue working across interactions. Codex extends the environment into software development. The individual products increasingly reinforce one another rather than existing as isolated tools.

The direction seems fairly clear: OpenAI would like ChatGPT to become somewhere work lives, not somewhere prompts merely happen.

That is an ambitious and, I think, compelling direction. It is also difficult to reconcile with a usage model that makes complementary parts of the same workflow fight over a hard quota.

Until now, if I encountered a difficult technical problem, there was little reason not to explore it properly. I could use ChatGPT to work through the architecture, argue about trade-offs, investigate edge cases and eventually reach a decision. Then I could open Codex and implement it.

Now that sequence has an explicit opportunity cost. The more advanced reasoning I use while deciding what to build, the less capacity I may have left to build it.

That changes behaviour surprisingly quickly. A question that was previously just “would better reasoning help here?” becomes “is this worth spending some of the Codex capacity I may need later?”

That is not a healthy question for an AI platform to teach its most engaged users to ask.

OpenAI says it expects the vast majority of people not to need to wait for resets more frequently than before. That may be entirely true. It may also be measuring the wrong group.

The people least likely to notice the change are probably those who still use ChatGPT transactionally: ask a question, get an answer, leave. They are important customers, but they are not necessarily the best representation of the future OpenAI itself appears to be building.

The more interesting group is the one already stitching the products together. Developers reason in ChatGPT and implement in Codex. Researchers move between investigation and analysis. People delegate longer tasks, accumulate persistent context and increasingly reach for AI whenever cognitive work appears. These users consume more compute precisely because they are using more of the ecosystem.

They also look suspiciously like the behaviour OpenAI presumably hopes becomes normal.

A shared hard allowance teaches that group to ration adoption. Use less reasoning now so that coding remains available later. Avoid an expensive model because another part of the workflow may need the same pool. Preserve capacity in one OpenAI product by deliberately using another OpenAI product less.

This isn't hypothetical for me. It happened today. ChatGPT consumed the allowance; when I later switched to Codex to work, I hit the limit.

The effect is particularly odd because the workloads reinforce one another. Better reasoning in ChatGPT does not generally replace my need for Codex. It often creates it. If a conversation produces a better design, the natural next step is implementation. If Codex uncovers an architectural problem, the natural next step may be to return to ChatGPT and think it through. The workflow is a loop, not a choice between two substitutes.

Putting both ends of that loop behind the same scarce resource introduces contention precisely where successful integration ought to be creating compounding value.

## Availability is part of capability

There is another reason this bothers me, and it has very little to do with abstract pricing theory. I have already changed AI provider once for substantially this reason.

Claude Code impressed me enormously. In some respects it still does. But eventually the quality of the model stopped being the only thing that mattered. I needed a development tool I could build a working day around, and restrictive usage limits made that difficult.

At some point the comparison stopped being “which model is better?” and became “which one can I rely on being available?”

That distinction matters much more once AI becomes infrastructure rather than novelty. A brilliant coding agent that periodically tells me to come back later is not dependable infrastructure. It is a service I have to schedule around. Availability becomes part of capability because a system I cannot invoke has, for the task in front of me, an effective capability of zero.

Codex largely removed that anxiety for me. Once I trusted it to be available, more of the surrounding workflow naturally moved towards OpenAI as well. ChatGPT became the obvious place to reason about work before handing it to Codex. Context accumulated, habits formed and the products began reinforcing one another.

That is why the shared allowance feels less like a pricing problem than a product-design problem.

OpenAI already has a more expensive tier for people who need substantially more capacity: Pro. I know that perfectly well because I have paid for it before. When I was using Codex professionally, heavily and to earn money, the economics were obvious. I was placing an unusually demanding workload on the service and getting substantial commercial value back from it. Paying substantially more for that did not bother me.

I assume OpenAI expects users like me to look at the new limits, remember how we used to work, and move back to Pro. As an upsell strategy that is perfectly understandable.

What bothers me is what now triggers the upsell.

There is a meaningful difference between paying more because I am running an extremely heavy professional coding workload and paying more because I want to have a genuinely deep conversation, spend an evening researching something properly, hand an ongoing problem to a Dot and still know that Codex will be there when I need it.

The latter is not an exceptional workload bolted onto ChatGPT. Increasingly, it is the behaviour ChatGPT itself is designed to encourage.

And once I move to Pro to preserve that experience, another question appears: what happens next month, or next year? As Dots become more useful, agents become more autonomous, context becomes richer and more of my working life settles inside the platform, how much more expensive does maintaining the experience become?

That uncertainty matters because the product is simultaneously encouraging me to become more dependent on it.

The first hit, after all, is always free.

That line is intentionally glib, but the mechanism behind it isn't. The more successful OpenAI is at making these products indispensable, the greater my willingness to pay to avoid losing access to them. There is nothing inherently wrong with charging for value. The danger is creating a relationship in which every increase in dependence also increases the anxiety that the next pricing or usage change will make the workflow I have built around the platform materially more expensive.

At that point I am no longer merely evaluating whether Pro is worth $100 this month. I am evaluating whether I am comfortable allowing OpenAI to become infrastructure in the first place.

That is a much more consequential purchasing decision.

## The strategic contradiction

The timing is what makes the whole thing difficult to understand.

OpenAI is shipping products that encourage deeper dependence at exactly the same time as it is making that dependence something users have to ration. Dots encourage persistent responsibility. Work encourages delegation. Pages and broader UI improvements encourage state and collaboration to accumulate inside ChatGPT. Codex encourages developers to move execution into the same ecosystem.

Taken together, the message is obvious: stop treating AI as something you occasionally query and start weaving it into the fabric of your work.

I think that is probably the right bet.

But if it is, then the usage model should reinforce it. The people who will not notice these limits are, almost by definition, the people who have not yet embedded OpenAI deeply enough into their workflows for the limits to matter. The people who do notice are closer to the desired end state.

Those seem like unusually dangerous users to teach to ration the product.

The larger strategic risk is that OpenAI is not merely competing for individual prompts anymore. It is competing with Anthropic, Google and others for the layer through which people use AI. Once someone has built workflows, accumulated context and developed habits around one ecosystem, that position becomes extremely valuable. The winner does not need to be best at every isolated task if continuing there is easier than leaving.

But the reverse is also true. Once a user learns that the layer they were beginning to treat as infrastructure may disappear halfway through a working day, alternatives stop looking like optional competitors and start looking like redundancy.

Redundancy has a habit of becoming migration.

Anthropic already taught me that lesson. Its limitations were one of the reasons substantial parts of my workflow moved to OpenAI in the first place. It would be peculiar for OpenAI to reproduce the same failure while simultaneously building a much broader and more ambitious platform around me.

## The final irony

While working on this article, I noticed myself doing things that yesterday wouldn't even have occurred to me.

- I checked which ChatGPT reasoning level I was using to make sure it was `instant`, because I had more important things to do later. Then I switched to `medium` because I wasn't sure I could trust the output.
- A little later I opened Codex and, for the first time, told it to skip writing a plan and just do the work.
- And I remembered Stack Overflow used to be a thing...

  While adding the frontmatter to this post, I couldn't remember which of the various multiline string control characters in YAML did what. A few moments later, I was reading Stack Overflow.

  I hadn't consciously decided not to ask ChatGPT. I just hadn't asked it. I genuinely cannot remember the last time I even visited Stack Overflow.

For a company trying to make increasingly capable AI disappear into the fabric of how we think and work, that seems like precisely the wrong direction.

And perhaps the most worrying effect of putting a meter back into the interaction? Eventually you stop looking at the meter. You just learn to go somewhere else.

That is why this blog post was finished with the help of Claude, to which I now have a subscription for the first time in 15 months.
