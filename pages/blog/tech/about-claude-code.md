---

title: "Claude code - A crash test"
date: 2026-08-11
tags: [AI]
category: tech
description: "What I learned from building a web app with Claude."
author: Enexo
---

# Building an App End-to-End with Claude Code: What Actually Happens

Before getting into the process, here’s the project I used as a testbed.

I built a **Spotify Favorite Dashboard**—a personal analytics app that pulls your Spotify data and turns it into a rich, explorable interface. It visualizes your favorite tracks, artists, genres, and listening habits across multiple dimensions.

👉 GitHub repo: 

The app is split into four main sections:

* **Overview**: high-level metrics like total songs, unique artists, listening time, and averages
* **Library**: deep dives into favorites, artists, albums, and genres with search and rankings
* **Insights**: analysis of popularity tiers, song duration, explicit content, and discovery patterns
* **Timeline**: how your music taste evolves over time, from daily activity to decade breakdowns

Under the hood, it connects to the Spotify API, fetches my liked tracks (and optionally playlists), and builds a local dataset that powers all these views.

But the most important part isn’t what it does, it’s *how it was built*.

This project was intentionally “vibe coded” as a crash test for Claude Code (with a bit of ChatGPT). The goal wasn’t perfection or production readiness—it was to push an AI-assisted workflow as far as possible with minimal manual planning and see where it holds up… and where it falls apart.

---

## The Setup: Treating AI Like a Teammate (Not a Tool)

The biggest mindset shift was this: Claude Code works best when you stop treating it like autocomplete and start treating it like a junior-to-mid-level engineer with excellent recall and strong pattern recognition. But unless you give it context, it has no idea what you’re trying to achieve. It also has a strong tendency to sound confident even when it’s wrong.

Instead of throwing one-off prompts at it, I structured the process more like a collaboration, with clear task definitions and incremental goals. The project started slowly and ramped up in features as they were implemented.

If you don’t do this, things drift *fast* when too much is being built at the same time.

---

## Phase 1: Scoping and Architecture

I started by outlining the app at a high level: What problem should it solve? What are the core features? Who are the target users?

I also defined a basic tech stack. In my case, that meant React, TypeScript, Vite, and a local dataset for storing the processed Spotify data. ::note[How is the data stored]

Claude was surprisingly good at suggesting reasonable architectures and breaking down features into components. But it struggled quite a bit when it came to keeping things appropriately scoped. It started to overengineer the project too early, suggesting tools that didn’t quite fit the scale or simply missing implicit product constraints.

**Lesson:** You still need to be the product owner. AI will happily design something impressive but misaligned.

---

## Phase 2: First Implementation

This is where things got interesting.

Claude can generate a lot of code quickly, but speed introduces a new problem: **volume without coherence**.

I saw common patterns such as functions that *almost* connected properly, missing glue code between components, and assumptions about state or data shapes that simply weren’t true.

It’s not that the code is bad—it’s that it’s **locally correct but globally inconsistent**.

What worked best was generating smaller chunks instead of entire systems. In other words, **divide and conquer**. By subdividing the work into smaller, well-defined tasks, I had much better control over the result. I also forced Claude to reference previously written code instead of letting it make assumptions about how the existing system worked.

---

## Phase 3: Debugging (Where You Spend Most of Your Time)

This is the part no one shows in demos.

When things go wrong, Claude is very helpful in debugging—but only if you give it the exact error messages, the relevant code, and, generally, the entire file rather than isolated snippets.

A clear description of the **expected behavior versus the actual behavior** also makes a huge difference.

Even then, it often guesses instead of reasoning, trying to solve issues in the wrong place. After a bit of back and forth without resolving the issue, Claude will generally backtrack and propose another solution, sometimes forgetting all the fixes it has already tried—even though those changes are still present in the codebase.

Another thing to watch out for is that it can propose fixes that introduce new issues, or “fix” symptoms rather than the root cause. Those aren’t necessarily a problem if you keep a close eye on the codebase, but that wasn’t the point of this project. I wanted to see how far I could let the AI drive development rather than constantly correcting it manually.

But when it works, it’s fast. It feels like having someone instantly scan your codebase for likely issues.

**Key tactic:** Treat every suggestion as a hypothesis, not a solution.

---

## Phase 4: Refinement and UX

Claude is surprisingly strong here.

I was quite surprised by how much of the frontend it could create. You give it a theme or a visual direction, and there it goes. With Tailwind CSS, it can build entire pages incredibly quickly.

It helped improve the UI structure and suggested better user flows. It created the navigation bar and organised the different information cards into well-defined pages.

However, it won’t necessarily challenge bad design decisions unless you explicitly ask it to. Without direction, you can easily end up with something that technically works but has an ugly or unintuitive UI/UX.

---

## What Actually Slows You Down

The bottleneck isn’t typing code anymore. It’s **thinking clearly enough to guide the AI** and keeping the current context in mind across long sessions.

It’s easy to leave Claude running while you go do some errands, only to come back and forget where you left it or what it was working on.

The real challenges become maintaining consistency when updating features, preventing regressions, avoiding “AI drift” where the codebase slowly loses coherence, and knowing when to stop prompting and just fix something manually.

In other words, you trade mechanical effort for cognitive effort.

---
## What Gets Dramatically Faster

Despite the friction, some parts of development become undeniably faster.

**Boilerplate is basically free.** Setting up repetitive structures, writing basic components, creating API wrappers, or generating the initial shape of a feature can be delegated almost entirely to Claude. None of this work is particularly intellectually interesting, but it normally takes time. With Claude, you can get a first version in seconds and spend your time reviewing and adapting it instead.

**Documentation also becomes much easier to maintain.** Claude can read the code it just wrote and generate documentation from it, or update existing documentation when the implementation changes. It’s still worth checking what it produces, but the barrier to actually documenting a project becomes much lower.

**Exploring alternatives is almost instantaneous.** Instead of spending an hour researching different approaches before deciding which one to try, you can ask Claude to implement two or three possible solutions and compare them. This makes experimentation much cheaper. You can throw away an approach that doesn’t work without having invested too much time into it.

The result is not necessarily that you write code faster. It’s that you dramatically shorten the distance between **having an idea and being able to test it**.

---

## The Reality Check

AI didn’t replace development. It changed the shape of it.

You still need **system design intuition**, because someone has to decide how the different pieces of the application should fit together. Claude can suggest an architecture, but it doesn’t necessarily understand which compromises make sense for your particular project.

You still need **debugging skills**. When Claude gives you a broken implementation, you need to be able to understand what went wrong and recognise when its proposed fix is actually making things worse. Otherwise, you can end up in a loop where the AI keeps patching problems it created itself.

You also need **product judgment**. Claude can build the feature you ask for, but it won’t automatically know whether that feature is actually useful, whether it belongs in the application, or whether it makes the user experience worse.

And finally, you still need **attention to detail**. AI-generated code can be convincing while containing small inconsistencies that only become apparent later. Someone still has to notice them.

What changes is the amount of mechanical work you have to do yourself.

You spend less time memorising APIs and syntax because Claude can usually retrieve or generate that information for you. You spend less time repeating the same patterns across files. You also spend less time jumping between documentation, Stack Overflow, GitHub issues, and your editor just to figure out how something is supposed to work.

The work doesn’t disappear. **The bottleneck simply moves.**

---

## Would I Do It Again?

Yes—but differently.

The first thing I would change is the architecture. I would spend more time defining the boundaries between components, deciding how data should flow through the application, and establishing conventions before letting Claude start generating large amounts of code.

I would also keep much tighter control over state and data models. These are the kinds of things that Claude can easily make assumptions about, and once those assumptions spread across multiple files, changing them becomes increasingly painful.

I would also make each generation smaller. The larger the task I gave Claude, the more likely it was to make several interconnected assumptions that later turned out to be wrong. Smaller tasks made it much easier to review what had actually changed and catch problems before they propagated.

Finally, I would introduce more manual checkpoints. After completing a significant feature, I would stop the AI, review the resulting code, test it properly, and only then move on. This adds a little friction, but it prevents the project from drifting too far away from the architecture I actually intended.

Claude Code is powerful—but it’s not magic. It’s a force multiplier for people who already know what they’re trying to build.
