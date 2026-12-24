---
title: Why We Chose TypeScript - and Why That Decision Matters for Agentic AI
date: 2026-01-28
description: How language and library choices affect working with coding agents.
draft: false
slug: /blog/why-we-chose-typescript
template: post
---

_This is the first post in a series where I’ll share how I use AI in practice on a real SaaS project - what works, what doesn’t, and where the hype breaks down._

Recently I spent a session with Claude Opus implementing a fairly complex interaction using React Flow. It involved maintaining the state of a graph, dealing with user interactions and various layout constraints. I was quite impressed with the results. Claude seemed to understand how React Flow applications are generally built and was able to make changes that fit into the existing implementation.

I have a considerably less pleasant experience working with Claude on the parts of our codebase that use ElectroDB.

ElectroDB is a library we use to model our data in DynamoDB and interact with it. It's written in TypeScript, just like React Flow, but even after working with it for a while I still need to refer to its documentation to remember which combinations of attributes, indexes and operations are valid. No model I've tried has been able to work with it reliably without making similar mistakes.

I suspect some of the difference has to do with how much information is available about the two libraries. There are plenty of examples of people building things with React Flow, and it's built on top of React, with which the models are extremely familiar. ElectroDB has a fairly opinionated API for expressing DynamoDB access patterns. A lot of the information about how to use it properly is particular to that library and isn't necessarily apparent from the TypeScript code that uses it.

Both libraries are useful to us, but I have to spend considerably more time checking the work that Claude does with one of them.

## Why TypeScript?

We chose TypeScript long before we were using coding agents on the project. It wasn't because I thought TypeScript was a particularly elegant language. I've worked with languages that have much nicer type systems, and there are quite a few things about JavaScript that I don't like.

What mattered to us was how widely used it was.

We were building a SaaS application and practically everything we needed to work on was well supported in the JavaScript ecosystem, from the frontend to interacting with AWS and various third-party APIs. Using the same language across different parts of the application made it easier to work on more than one of those parts and to share code where that made sense.

It also meant that a developer joining our team could be reasonably familiar with our way of doing things without having worked on our particular codebase. There are plenty of examples of how to work with the technologies we use and, perhaps more importantly, there are plenty of examples of what to do when something goes wrong.

I hadn't anticipated how important these considerations would be to the way we work with AI.

A coding agent has to navigate much the same ecosystem as a developer. The more conventional our choices are, the less context I need to provide about how to go about implementing a feature. If an agent is having trouble with a popular library it has a fairly good chance of finding a relevant example. If the library is less commonly used, its documentation and tests become that much more important.

This isn't a particularly compelling reason to choose a language if it doesn't do what you need it to do. But for the kind of application we're building, it's been a nice benefit of our choice of TypeScript.

## TypeScript and reviewing code

One of the things I like about TypeScript for AI-assisted development is that an agent can discover quite a bit about how the application works by looking at its types. If we have well-defined interfaces between parts of the application, it's easier for the agent to understand what information is available to it and what shape the code it writes needs to take.

It's useful for me when reviewing that code, too. I can see what has changed in the contract between two parts of the system, rather than having to infer it from their implementations. And if an agent changes an interface, the TypeScript compiler can help identify other parts of the application affected by the change.

Of course, the fact that code compiles doesn't mean it's correct. The ElectroDB example is a good illustration of that. There are rules about how to query our data that can't be inferred just from the fact that an operation is well typed.

I find the value of TypeScript here has as much to do with how we structure our own application as it does with the language itself. Explicit interfaces, predictable APIs and familiar conventions are things we need to think about when building the system. Choosing TypeScript doesn't do that work for us.

I'm talking mainly about using coding agents to develop our application, rather than building AI functionality into the application itself. Those are two different things, even though several of the same architectural decisions can be useful in both cases.

There were a lot of things I considered when choosing a language for the project. How easy it would be for an AI agent to work on it wasn't one of them. I'm quite happy that the things that made TypeScript a sensible choice for our team have also made it a sensible choice for the way we're working now.
