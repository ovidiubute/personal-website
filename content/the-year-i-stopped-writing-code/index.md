---
title: The Year I Stopped Writing Code
date: 2026-12-24
description: A year of building a production SaaS platform without writing code by hand, and what happened when reviewing it became the hard part.
coverImage: /social/the-year-i-stopped-writing-code.png
draft: false
slug: /blog/the-year-i-stopped-writing-code
template: post
---

_This is the fifth post in a series where I share how I use AI in practice on a real SaaS project - what works, what doesn't, and where the hype breaks down._

On January 1st, 2026, I set myself a rather ridiculous goal. I wanted to see if I could go an entire year without writing code by hand.

I've been writing software since 2005. Even more ridiculous than the goal itself was the fact that I was working on a production SaaS product. I wasn't going to spend the year building little applications for myself, where nobody would care if something broke.

It's late December now and, to my own surprise, I haven't written any code by hand since. I haven't even opened an IDE for the past six months.

Looking back at my work this year, I've merged 1,107 pull requests across 11 repositories. Before anyone reads too much into that number, it includes everything from dependency upgrades and version bumps to fairly complex product features. Pull requests are a terrible unit of measurement for the value of an engineer's work. But the volume of code moving through our system does help explain what happened next.

## It was never about writing code

I've been saying for years that the job of a software engineer is not writing code. It's reading code.

Before I could write 200 lines of code, I would often have to read 5,000. I had to understand why things were done a certain way, how my change would affect the rest of the system, and what I might break in the process. The actual writing was relatively inexpensive.

With coding agents the ratio has changed considerably. I can ask Claude to implement something, it can write 1,000 lines of code, and now I have to work out how much of that code should actually exist. There's a difference between solving a problem and generating a perfectly valid solution that will make the next ten problems harder to solve.

Models love writing code. If you don't intervene, they will quite happily write a lot of it.

My job, as I see it, is to solve customer problems with the least amount of code. That's still very hard.

## What the agent brings to the table

One of the more interesting features I worked on this year was a system for customers to subscribe to changes in their data.

I knew we needed a FIFO queue. What I didn't know was that there was a specification called CloudEvents, so my initial inclination was to build on the event format we already had. Claude suggested using that specification instead. It also suggested using SNS subscription filtering, something I hadn't previously worked with.

Both were valuable architectural suggestions. We were able to rely on existing capabilities instead of writing more of our own code.

I would estimate that this feature would have taken me about a week in 2024. A good portion of that time would have gone into reading. There is, however, an uncomfortable caveat to that estimate: I would probably have known more about the technologies involved at the end of that week.

Earlier in the year, we encountered an issue with events arriving out of order in one of our data synchronization pipelines. Claude never identified the problem. One of my colleagues caught it with his end-to-end test suite. We then spent time reading the AWS documentation together to understand what was actually happening and why we needed to change the architecture.

Once we understood it, Claude implemented the fix.

In one case the model taught me something useful about AWS. In the other, understanding AWS was a prerequisite for getting anything useful out of the model. I don't think there's a contradiction there.

## The codebase made a difference

The results didn't look particularly spectacular at the beginning of the year. Here's how my merged pull requests were distributed:

| Quarter | Merged PRs |
| --- | ---: |
| Q1 | 163 |
| Q2 | 195 |
| Q3 | 262 |
| Q4 (through December 23) | 487 |

A large part of my work in the first half of the year was on the platform itself: consolidating Lambda functions, building an audit trail, designing an MCP server, and improving the event-processing infrastructure. In the second half I was able to build a lot of customer-facing functionality on top of it. The model was also getting considerably better, but I was making changes to the way it worked on our codebase throughout the year.

One of the most effective changes I made was to require a red/green feedback loop in our coding skill. I want Claude to run the relevant code before making a change, and again afterwards, so it can demonstrate what it has actually changed. For a bug, that might mean reproducing the failure first and then showing that the test passes. The improvement in the quality of its output was remarkable.

We also added hooks that build and test affected packages using Rush, rather than hoping that an agent remembers to do it. And I removed what I estimate to be about 60% of our AI-context documentation. Much of it consisted of information that an agent could just as easily discover for itself using its tools.

I've written before about [monorepos](/blog/monorepo-development), [infrastructure as code](/blog/why-ai-finally-breaks-clickops) and [the value of predictable abstractions](/blog/abstractions-can-wait). A lot of the engineering work that makes our AI workflow possible was done before we started working this way. The layers of the application are quite rigid. We enforce import boundaries. We have a build system that understands the dependency graph of our monorepo. We run about 10,000 unit, integration and end-to-end tests in CI.

I'd be very hesitant to draw conclusions about the effectiveness of coding agents without first looking at the environment they're being asked to operate in.

## I couldn't keep up with code reviews

By the autumn I had a fairly serious problem. I was still trying to review pull requests the way I'd been doing it my entire career.

On a normal day, our team might ship five pull requests. On a particularly busy day it can be twenty. Reading and reasoning about all those changes, while also trying to get my own work done, was becoming unsustainable.

I asked a colleague to build us a code review skill. He did an excellent job. We now have a checklist that encodes the things that matter to us. The output of a review is structured according to the type and seriousness of the changes, so I know where my attention is most warranted. I have a Claude Code session running separately from my development session that periodically looks for new work on GitHub and posts a review.

I still approve pull requests myself. I don't trust an AI agent to ship code on its own. I work on a B2B product and the idea of having to explain to a customer that an autonomous agent broke their software because nobody bothered to look at a change is something I'm not particularly comfortable with.

There is something rather absurd about using one model to generate a lot of code and then another instance of the same model to sift through it. As a process it feels extraordinarily inefficient. And yet it allows us to get features out in a fraction of the time we used to need.

## What I spend my time doing now

I've spent considerably more time doing product work this year. There are several features that I've taken all the way from gathering requirements to writing the design specification, getting it approved, designing the UX, implementing it and testing it. I use Claude Artifacts to explore designs and browser-based QA to generate additional test scenarios, which can then become part of the test suite. I haven't written a test by hand this year either.

I don't run dozens of agents in parallel. In fact, most of the time I work in one development session alongside the code review session. I built a little Mac application to tell me which Claude sessions need attention and found that I can realistically deal with about four at a time before I become exhausted.

I would estimate that our team's delivery velocity is about three times what it was in 2024. We can have a conversation about a product change today and have it running in our development environment tomorrow. That would have been quite unusual two years ago. We do this with Claude Code subscriptions rather than cloud agents.

## Would I go back?

No. Not even for a moment.

But I do sometimes wonder what the implications are of spending less time reading documentation, understanding libraries and wrestling with the implementation of a difficult problem. I have learned a lot this year. I also feel that much of what I've learned is more superficial than the knowledge I'd have acquired doing the same work a few years ago.

And there's something else that worries me. Increasingly rarely do I encounter a feature and think that Claude couldn't have implemented it.

What I do encounter, quite regularly, is a solution that I wouldn't have chosen. An abstraction that doesn't need to exist. An architectural boundary that shouldn't be crossed. A customer problem that could have been solved in a much simpler way.

I spent the year finding out whether I could stop writing code. I can. What I haven't figured out is how to stop thinking about what code we should write in the first place.
