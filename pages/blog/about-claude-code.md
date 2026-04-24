---
title: "Claude code - A crash test"
date: 2026-04-10
tags: [AI]
category: tech
description: "What I learned from building a web app with Claude"
author: Enexo
---

# Building an App End-to-End with Claude Code: What Actually Happens

Before getting into the process, here’s the project I used as a testbed.

I built a **Spotify Favorite Dashboard**—a personal analytics app that pulls your Spotify data and turns it into a rich, explorable interface. It visualizes your favorite tracks, artists, genres, and listening habits across multiple dimensions: overview stats, library exploration, listening insights, and long-term timelines.

👉 GitHub repo: https://github.com/ArtBalan/spotify-favorite-dashboard

The app is split into four main sections:

* **Overview**: high-level metrics like total songs, unique artists, listening time, and averages
* **Library**: deep dives into favorites, artists, albums, and genres with search and rankings
* **Insights**: analysis of popularity tiers, song duration, explicit content, and discovery patterns
* **Timeline**: how your music taste evolves over time, from daily activity to decade breakdowns

Under the hood, it connects to the Spotify API, fetches your liked tracks (and optionally playlists), and builds a local dataset that powers all these views.

But the most important part isn’t what it does—it’s *how it was built*.

This project was intentionally “vibe coded” as a crash test for Claude Code (with a bit of ChatGPT). The goal wasn’t perfection or production readiness—it was to push an AI-assisted workflow as far as possible with minimal manual planning and see where it holds up… and where it falls apart.

---

## The Setup: Treating AI Like a Teammate (Not a Tool)

The biggest mindset shift was this: Claude Code works best when you stop treating it like autocomplete and start treating it like a junior-to-mid-level engineer with:

* excellent recall,
* strong pattern recognition,
* zero context unless you provide it,
* and a tendency to sound confident even when wrong.

Instead of throwing one-off prompts, I structured the process more like collaboration:

* Clear task definitions
* Incremental goals
* Frequent corrections
* Explicit constraints

If you don’t do this, things drift *fast*.

---

## Phase 1: Scoping and Architecture

I started by outlining the app at a high level:

* What problem it solves
* Core features
* Target users
* Basic tech stack

Claude was surprisingly good at:

* Suggesting reasonable architectures
* Breaking features into components
* Recommending libraries and patterns

Where it struggled:

* Overengineering too early
* Suggesting tools that don’t quite fit the scale
* Missing implicit product constraints

**Lesson:** You still need to be the product owner. AI will happily design something impressive but misaligned.

---

## Phase 2: First Implementation

This is where things got interesting.

Claude can generate a lot of code quickly—but speed introduces a new problem: **volume without coherence**.

Common patterns I saw:

* Functions that *almost* connect properly
* Inconsistent naming across files
* Assumptions about state or data shape that weren’t true
* Missing glue code between components

It’s not that the code is bad—it’s that it’s **locally correct but globally inconsistent**.

What worked best:

* Generating smaller chunks instead of entire systems
* Constantly asking: “How does this connect to what already exists?”
* Forcing it to reference previously written code

---

## Phase 3: Debugging (Where You Spend Most of Your Time)

This is the part no one shows in demos.

Claude is very helpful in debugging—but only if you give it:

* Exact error messages
* Relevant code (not just snippets out of context)
* A clear description of expected vs actual behavior

Even then:

* It sometimes guesses instead of reasoning
* It can propose fixes that introduce new issues
* It may “fix” symptoms rather than root causes

But when it works, it’s fast—like having someone instantly scan your codebase for likely issues.

**Key tactic:** Treat every suggestion as a hypothesis, not a solution.

---

## Phase 4: Refinement and UX

Claude is surprisingly strong here.

It helped with:

* Improving UI structure
* Suggesting better user flows
* Cleaning up repetitive code
* Refactoring for readability

This is where it starts to feel less like a generator and more like a collaborator.

However:

* It tends to default to generic UX patterns
* It lacks strong product intuition unless guided
* It won’t challenge bad design decisions unless prompted

---

## What Actually Slows You Down

The bottleneck isn’t typing code anymore—it’s **thinking clearly enough to guide the AI**.

The hardest parts were:

* Keeping context consistent across long sessions
* Preventing regressions when updating features
* Avoiding “AI drift” where the codebase slowly loses coherence
* Knowing when to stop prompting and just fix something manually

In other words: you trade mechanical effort for cognitive effort.

---

## What Gets Dramatically Faster

Despite the friction, some things are undeniably better:

* Boilerplate is basically free
* Documentation writes itself
* Refactoring is low-effort
* Exploring alternatives is instant
* You can “unstick” yourself quickly

It compresses the time between idea and iteration.

---

## The Reality Check

AI didn’t replace development. It changed the shape of it.

You still need:

* System design intuition
* Debugging skills
* Product judgment
* Attention to detail

What you *don’t* need as much:

* Memorization
* Manual repetition
* Context switching across docs

---

## The Biggest Insight

The quality of the app was directly proportional to the quality of my prompts—and more importantly, my **clarity of thought**.

If I was vague, the code was vague.
If I was precise, the output improved dramatically.

Claude didn’t remove the need to think—it punished me when I didn’t.

---

## Would I Do It Again?

Yes—but differently.

Next time I would:

* Define stricter architecture upfront
* Keep tighter control over state and data models
* Limit generation size even more
* Introduce more manual checkpoints

Claude Code is powerful—but it’s not magic. It’s a force multiplier for people who already know what they’re trying to build.

---

## Final Thoughts

Building an app with AI feels less like “automation” and more like **managing an extremely fast, slightly chaotic collaborator**.

If you expect perfection, you’ll be frustrated.
If you learn how to steer it, you’ll move faster than you thought possible.

The real skill isn’t coding anymore—it’s *directing intelligence*.

And that’s a very different job.
