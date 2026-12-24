---
title: AI Killed Clever Libraries
date: 2026-02-06
description: Why a library's ecosystem matters when you're working with coding agents.
draft: false
slug: /blog/ai-killed-clever-libraries
template: post
---

_This is the second post in a series where I share how I use AI in practice on a real SaaS project - what works, what doesn’t, and where the hype breaks down._

For much of my career I used to get quite excited about discovering a library with a particularly good API. I liked libraries that kept their scope small and felt as if somebody had put a lot of thought into how they were going to be used. I still do.

The problem is that it's relatively easy to evaluate a library when you're getting started with it. You only really find out how good a job the maintainers have done with the documentation and how well the library is supported when you do something a little more complicated. You might be relying on examples that were written for a previous version, or discover that an issue affecting you hasn't received a response in months.

Those were things I was fairly willing to deal with when I was writing code myself. I'm somewhat less inclined to deal with them now that I'm working with coding agents.

## When the documentation doesn't help

In my [previous post about TypeScript](/blog/why-we-chose-typescript) I wrote about how differently Claude works with React Flow and ElectroDB. Both are useful libraries that are written in the same language, but I need to intervene considerably more often when Claude is working with the latter.

The problem is particularly frustrating when the model gets stuck trying to do something that isn't supported by a library. Sometimes it's using an API that existed in an earlier version of the library, and sometimes it's suggesting one that doesn't exist at all. It can take several attempts to get it to abandon that approach. In the time I've spent doing this I might as well have gone and read the documentation myself.

With a library that a lot of people use, both Claude and I have a much better chance of coming across somebody who has already tried to do what we're trying to do. There may be an issue on GitHub about it, or an example in somebody else's codebase. There's also a good chance the model has already seen examples of how to work with the library during its training.

That doesn't mean a larger or more popular library is necessarily better designed. It's just considerably easier to find help when you have trouble using it.

## When the model decides to write its own library

One of the things that bothers me about working with coding agents is their propensity to implement things for which perfectly good libraries already exist.

Writing a quick retry mechanism, a cache or a rate limiter is fairly straightforward. It takes quite a bit more effort to account for the things that happen when you're using one of these in production. I'd much rather use something that other people have been using for years than discover all of those problems for ourselves.

An LLM can generate the implementation in a matter of seconds, which is exactly what makes it so tempting to accept it. But the time it took to implement something was never the only consideration in deciding whether we should maintain it ourselves. Ideally I'd like the model to first see if there's a library we're already using that can do the job.

## What I look for in a library now

I think I've become a little more conservative in the way I choose libraries. These are some of the things I pay attention to:

- Is the project still maintained? How long do reported bugs tend to go unaddressed?
- Is there more than one person maintaining it?
- Is the documentation useful for the version we're actually going to use?
- Are people using it in production, and can I find examples of how they're using it?

I don't think a library needs a new release every week to be worth using. Some fairly mature pieces of software don't need to change very often. And there are certainly cases where a less well-known library is a better fit for what we need. I'd still want to understand what we're taking on in terms of maintaining it or working around its limitations.

Much of this was good advice even before AI. The difference for me is that the amount of time I have to spend helping an agent navigate a dependency has become a factor in choosing it. If two libraries solve the same problem reasonably well, I'd be hard pressed to justify picking the one whose behaviour I have to explain to Claude every time I want to implement something with it.
