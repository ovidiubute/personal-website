---
title: Why AI Finally Breaks ClickOps
date: 2026-02-14
description: When AI joins your team, "just clicking around in AWS" stops working.
draft: false
slug: /blog/why-ai-finally-breaks-clickops
template: post
---

_This is the third post in a series where I’ll share how I use AI in practice on a real SaaS project - what works, what doesn’t, and where the hype breaks down._

Before we had a UI or anything we could demo to a customer, we had already invested heavily in codifying our AWS infrastructure. At the time it felt like a somewhat premature thing to be doing. There was a product to build, and the work we were doing on the infrastructure wasn't going to be particularly visible to anyone outside the engineering team.

We standardized on Infrastructure as Code (IaC) using [OpenTofu](https://opentofu.org/), used [Digger](https://digger.dev/) to run infrastructure plans as part of our pull requests, and set up our deployments using [GitHub Actions](https://github.com/features/actions). The idea was that if something existed in our AWS account, it should also exist in version control.

That meant trying to avoid manual configuration in the AWS console, temporary IAM policies and changes to individual environments that nobody else on the team knew about. I wanted us to be able to recreate our infrastructure without having to consult the person who'd set it up in the first place.

I hadn't anticipated how useful this would turn out to be when we started working with coding agents.

## Working on infrastructure with AI

A fair amount of work on our application involves making changes to the underlying infrastructure. We might adjust an ingestion pipeline, introduce a queue, change how a Lambda function is deployed, or restrict the permissions of a particular service. These are often part of implementing a feature rather than separate pieces of work.

Because our infrastructure is defined in OpenTofu, an agent working on any of those features can inspect how the resources are configured alongside the application code. It can change an IAM policy if the code needs access to a new resource, or work on the configuration of a queue as part of implementing a new asynchronous workflow. Those changes end up in the same review process as the application changes.

Imagine trying to do the same thing if much of your infrastructure had been configured manually in AWS over the course of several years. Even if you gave an agent access to the AWS APIs, it would have to work out why one environment was configured differently from another and which of those differences were actually intentional. It would be a fairly unpleasant task for a new developer joining your team as well.

The nice thing about running infrastructure plans in pull requests is that you don't have to rely entirely on either the developer or the agent's interpretation of what a change will do. You can look at the proposed changes to the actual infrastructure before applying them.

I think this is particularly important now that generating infrastructure code has become so inexpensive. It's relatively easy to ask an agent to make several changes at once, but it doesn't follow that those changes will be safe to apply.

## AWS Organizations and Control Tower

Of course, we ran into quite a few problems trying to define everything in OpenTofu. AWS is a large collection of services developed over many years, and the experience of configuring them programmatically varies quite a bit.

One of the first things we struggled with was AWS Organizations. I would've thought setting up an organization, accounts and organizational units would be a fairly straightforward process. For parts of the setup we ended up having to configure things manually and use CloudFormation.

Then there was AWS Control Tower, which is supposed to simplify much of this work. Trying to codify the setup of Control Tower itself was a rather different story. You'd start out writing infrastructure code and, 45 minutes later, find yourself staring at the AWS console wondering why something wasn't exposed through an API.

## Working across AWS regions

Another interesting one is CloudFront. It's a global service, but if you want to use an ACM certificate for a custom domain, that certificate has to be in us-east-1.

We wanted to deploy our infrastructure in a single region, so having to create a certificate in Virginia just to use a global AWS service was somewhat irritating. What was otherwise a single-region setup now needed to coordinate the provisioning of resources in two regions.

It's not a particularly difficult problem to solve once you know about it. I would, however, much rather have the relevant provider configuration and dependencies defined in OpenTofu than have to remember to create that certificate in the right region when bringing up a new environment.

## Getting access to Bedrock models

My favourite example was Bedrock.

For a while, enabling access to certain models required us to go into the AWS console and request access manually. There we were trying to automate the deployment of an application that used AI models, only to find that we needed somebody to log into AWS and click a button before we could actually use them.

To AWS's credit, that particular requirement was eventually removed. It's a good example of the difficulties you run into when using relatively new cloud services in an application that you want to deploy in a repeatable manner.

I'm not particularly dogmatic about everything having to be provisioned using IaC. If there are things that we can't automate, I'm happy to do them manually, provided we document them. I don't think the problem is having a few manual steps in the process. It's having to discover what those steps were when you're trying to set up a new environment six months later.

## How much work needs to go through a DevOps team?

I wrote about the distinction between [enablers and gatekeepers](/blog/enablers-gatekeepers) a few years ago. A lot of the need for gatekeeping in DevOps is understandable. If making a change to an environment is risky, or if only a couple of people understand how it's configured, you're going to be reluctant to give other developers responsibility for it.

The problem is that almost any change to the application might necessitate a change to the infrastructure. If a developer needs to speak to someone on another team every time they want to add a queue or change a permission, it can take considerably longer to get a feature working than it takes to implement it.

By defining our infrastructure in code and using the pull request process to review planned changes, we've been able to reduce the need for some of that coordination. The developer can make the change themselves, and the people reviewing it can see both why it was needed and what is going to happen when it gets deployed. We're not doing away with reviewing infrastructure changes. We're making it easier for more people to contribute to them.

This is how I want to work with AI as well. I want Claude to be able to work on a feature that involves both the application and the infrastructure without somebody having to go into the console to finish the job for it.

I'm glad we made this investment when the infrastructure was relatively small and we were still figuring out the product. If we'd waited a few years, we would've had a considerably more complicated system to codify, at precisely the point when we wanted to start working on it much faster.

_December 2026 update:_ Looking back, probably the best example of why this mattered is our bring-your-own-cloud (BYOC) project. Without the work we'd put into Infrastructure as Code, I don't think we could have done it.
