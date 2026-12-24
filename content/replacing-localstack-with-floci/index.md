---
title: Replacing LocalStack with Floci
date: 2026-12-24
description: How we migrated our local AWS infrastructure to Floci, what I learned from contributing 36 pull requests with Claude, and why this particular use of coding agents worked so well.
draft: false
slug: /blog/replacing-localstack-with-floci
template: post
---

_This is part of a series where I share how I use AI in practice on a real SaaS project - what works, what doesn't, and where the hype breaks down._

In January 2026 I argued that we should upgrade to the most expensive tier of LocalStack because we needed support for Amazon Verified Permissions. By the end of the year we were no longer using LocalStack at all.

Getting our application to run against a different AWS emulator involved contributing to an open-source Java project. I ended up with 36 of my pull requests merged into that project without reading the Java code.

## Why we moved away from LocalStack

For much of 2025 I was quite happy with LocalStack. I'd submitted several bug reports and had conversations with the team on Slack. They were generally quite responsive and I was impressed by how quickly some of our issues were fixed.

Towards the beginning of 2026 that started to change. Some of the bugs we reported took weeks or months to get addressed, if they were addressed at all. In March, LocalStack [moved to a single image requiring an auth token](https://blog.localstack.cloud/localstack-single-image-next-steps/), ending support for its Community edition as a separate distribution.

We were paying for the product anyway, so this didn't directly affect how we used it. It did, however, prompt us to look more seriously at alternatives.

A colleague of mine came across [Floci](https://github.com/floci-io/floci) around that time. It's an MIT-licensed implementation of AWS services that you can run locally. I tried it and didn't get particularly far. Our application uses more than 30 AWS services and some of the ones we needed weren't implemented yet.

I kept coming back to the project over the following months. In September I tried deploying our entire infrastructure against Floci using OpenTofu and, to my surprise, got only a handful of errors.

At this point it seemed more interesting to see if I could get those errors fixed than to wait another few months for the project to mature.

## Contributing to Floci

Looking through the repository, it was fairly obvious that a lot of the work was being done with the help of LLMs. Even the interactions around pull requests seemed to be heavily AI-assisted.

On the evening of September 11th I gave Claude Code a fairly loose objective: get our infrastructure working against Floci by fixing the problems upstream, submitting pull requests and addressing the feedback until the changes were accepted. I left it running overnight.

There are [six PRs](https://github.com/floci-io/floci/pulls?q=is%3Apr+author%3Aovi-fabric+created%3A2026-09-11) from that first day covering API Gateway, DynamoDB Streams, Athena and Glue. Not all of them got merged that day. One of the more interesting ones actually took a couple of days to resolve.

The issue was with routing in API Gateway REST APIs. Consider an API which has a PATCH endpoint at /users/me and a GET endpoint at /users/{userId}. What happens if you make a GET request to /users/me?

Claude had proposed [a change to the routing logic](https://github.com/floci-io/floci/pull/3399), but during the review there was some disagreement over what AWS would actually do. The documentation didn't give us a particularly useful answer. Claude had made an assumption about how the router would deal with greedy path parameters which turned out to be wrong.

I gave Claude access to a real AWS development environment, where we only work with synthetic data, so it could set up an API and make the requests itself. It found that AWS could fall back to a less specific route with the appropriate HTTP method, including a greedy route. The resulting fix was simpler than the one Claude had initially proposed.

That was probably the most useful thing I did to improve the quality of its contributions. I didn't want Claude to implement what it thought the AWS documentation said. I wanted it to observe what AWS did and implement that behaviour, including the errors.

For instance, we found that API Gateway returns a 403 with a Missing Authentication Token error for certain requests to nonexistent routes or methods. Floci was returning a 404 or a 405 instead. [Fixing that](https://github.com/floci-io/floci/pull/3547) meant changing the tests as well as the implementation. A passing test that asserts the wrong behaviour isn't particularly useful in an AWS emulator.

Over the following weeks I pointed Claude towards other areas of the application we were having problems with. Some of the Step Functions and JSONata functionality we'd needed had been reported to LocalStack months before. I also ended up contributing implementations of some of the Athena and Glue APIs we were missing.

We now run our local infrastructure against Floci. In fact, we use it to run more of our infrastructure locally than we did with LocalStack, since there were services we previously had to skip. It also starts faster and, in our experience, uses less memory.

## Reviewing the contributions

I had a look at [my work account's pull requests](https://github.com/floci-io/floci/pulls?q=is%3Apr+author%3Aovi-fabric) and [my personal account's pull requests](https://github.com/floci-io/floci/pulls?q=is%3Apr+author%3Aovidiubute) while writing this post. All 36 were merged. 22 of them were merged within 24 hours and the median time to merge was about 12 hours.

What I found more interesting than the speed of the reviews was their quality. The review process regularly picked up things Claude had got wrong, particularly around test coverage and the precise behaviour of the AWS APIs.

On one of the [Bedrock AgentCore PRs](https://github.com/floci-io/floci/pull/3557), for example, the review identified that two parameters were being validated in the wrong order. When both were invalid, our implementation returned a different error from AWS. A test was subsequently added for that particular combination of inputs. It's not the sort of thing I would have thought to test.

The maintainers of Floci have done an excellent job with the project's CI and the tools they use to review code. There's a fairly detailed set of [instructions for coding agents](https://github.com/floci-io/floci/blob/main/AGENTS.md). There are checks for things like code style, and the project puts a lot of emphasis on integration tests using the actual SDKs. The AI-assisted review process was also quite good at identifying duplicated code.

I didn't have to learn the project's conventions by reading through its implementation. I could let Claude work out how to make a change, deal with the feedback it got on GitHub and demonstrate that the code behaved the way it was supposed to. I wasn't the one deciding whether to merge it, either.

## What was different about this project?

In my [previous post about building our audit trail](/blog/building-an-audit-trail-with-claude) I wrote about how much time I spent trying to get Claude to simplify an implementation which already worked. I wouldn't have been comfortable building that feature the way I approached the work on Floci.

With Floci I had a very clear idea of what the result should be. I could have Claude write a little program using the AWS SDK, run it against AWS and run it against Floci. If the results were different, we had something concrete to work on. I could then deploy our infrastructure and run our own integration tests against it.

On the product I work on, we're the ones designing the API in the first place. We're also designing the data model, deciding what information a customer needs and trying to anticipate the kinds of things they're going to want to do with it in the future. I can't give Claude access to another instance of our product to find out what an API we haven't designed yet should do.

This doesn't mean that implementing an AWS emulator is easy, or that the design of the emulator itself doesn't matter. It does mean that a large portion of the work I was asking Claude to do had a very well-defined outcome, which it could independently verify. And there were people who understood the codebase better than I did on the other side of the pull requests.

I'm not sure I'd have thought much about this distinction a couple of years ago. Both would have been software engineering problems I'd have solved by writing code. Now it makes quite a difference to how much of the work I feel comfortable delegating to an agent.

## The economics

A year ago I wouldn't have considered taking a couple of weeks out of my schedule to contribute support for a few AWS services to a Java project. It would have been cheaper for us to pay for a commercial product and hope that the bugs got fixed.

What the maintainers of Floci have managed to do is create an environment in which a developer who needs some missing AWS functionality can contribute it without much familiarity with the project's language or implementation. The developer pays for the tokens, the project gets the code and everyone who uses it benefits from the change.

Of course, LocalStack has access to LLMs as well. Looking through their recent release announcements, I get the impression that the pace of development has picked up. I wouldn't be particularly interested in trying to establish which of the two projects has the most complete implementation of AWS anyway. What I care about is that I can run our application locally and do something about it when I can't.

Quite a few of the features I contributed were things we'd previously asked LocalStack to implement. I'd been paying for a product and waiting months for some of the issues to be addressed. I was now getting those features implemented upstream in a matter of days using a coding agent that I was already paying for.

We used to have to decide whether to skip an AWS service in our local environment or wait for support. Now, if something is missing, my first inclination is to see if we can contribute it.
