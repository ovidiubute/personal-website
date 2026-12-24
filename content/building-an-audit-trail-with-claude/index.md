---
title: Building an Audit Trail with Claude
date: 2026-12-24
description: Designing an audit trail around DynamoDB Streams, S3 and Athena and implementing it with Claude.
draft: false
slug: /blog/building-an-audit-trail-with-claude
template: post
---

_This is part of a series where I share how I use AI in practice on a real SaaS project - what works, what doesn't, and where the hype breaks down._

About a year before I got around to building an audit trail for our SaaS application, I had already decided how I wanted to implement it. When I eventually started working on it with Claude, I got the first version working in about a week. I then spent several more weeks on and off polishing it.

In my [previous post](/blog/the-year-i-stopped-writing-code) I wrote about moving from writing code to reviewing it. This feature is a good example of why.

## Capturing changes

The initial requirement was to give customers a history of all the changes made to the metadata on a record, along with information about who made a change and when. Our head of product later suggested capturing where the change originated and giving users the option of providing a reason for making it.

We use DynamoDB as the main data store for our application. We write to it from the web application, our API, an MCP server and various background jobs, some of which are implemented as Step Functions workflows.

I didn't want to add another write operation to our codebase every time we wrote something to DynamoDB. Even if we did a good job of implementing this initially, how could we ensure that a developer or a coding agent remembered to do it when adding a new feature two years from now?

I knew there was a way of implementing this using DynamoDB Streams. We take the old and new versions of an item from the stream and store them as JSON in S3, processing the changes asynchronously using SQS and Lambda. I use Athena to query the data. I also had a conversation with an AWS solutions architect about the design. I don't like designing things in a vacuum and I don't think that has changed because I have access to an LLM.

<figure class="audit-diagram">
  <div class="audit-diagram-flow" role="group" aria-label="Audit trail data flow from application writes to the history interface">
    <div class="audit-node audit-sources">
      <strong>Application writes</strong>
      <span>Web UI, API, MCP, Step Functions</span>
    </div>
    <div class="audit-arrow audit-arrow-1" aria-hidden="true"></div>
    <div class="audit-node audit-database">
      <strong>DynamoDB</strong>
      <span>Streams capture old and new item images</span>
    </div>
    <div class="audit-arrow audit-arrow-2" aria-hidden="true"></div>
    <div class="audit-node audit-processing">
      <strong>Audit processing</strong>
      <span>SQS queue and Lambda workers</span>
    </div>
    <div class="audit-arrow audit-arrow-3" aria-hidden="true"></div>
    <div class="audit-node audit-storage">
      <strong>Amazon S3</strong>
      <span>Old and new JSON objects<br>Tagged retention: 30 days–7 years</span>
    </div>
    <div class="audit-arrow audit-arrow-4" aria-hidden="true"></div>
    <div class="audit-node audit-query">
      <strong>Amazon Athena</strong>
      <span>Queries audit data in S3</span>
    </div>
    <div class="audit-arrow audit-arrow-5" aria-hidden="true"></div>
    <div class="audit-node audit-history">
      <strong>Audit history</strong>
      <span>Tenant audit log and individual record history</span>
    </div>
  </div>
  <figcaption>Audit data flow. Changes are captured asynchronously; the stored history is queried separately from the write path.</figcaption>
</figure>

We ended up with more functionality than we'd been asked to build. We can audit changes to schemas, datasets, fields and users, as well as record metadata. I didn't have to implement a separate audit trail for any of those entities. In fact, I ended up having to exclude information that wasn't relevant to the customer rather than explicitly including everything they might want to see.

When a new entity is added to the data model, we don't have to think about including it in the audit trail. We have to make a decision if we don't want to include it.

Storing the full objects in S3 also meant I didn't have to decide upfront which parts of an object would be interesting to us a year from now. The retention period is configurable at the tenant level, ranging from 30 days to seven years. I used S3 object tags and lifecycle rules to manage expiration. We also have the option of using [S3 Object Lock](https://docs.aws.amazon.com/AmazonS3/latest/userguide/object-lock.html) in compliance mode to protect the underlying object versions for their retention period, although we haven't implemented that yet.

## Who made the change?

There was one fairly obvious detail that neither I nor Claude had thought through properly. A DynamoDB Stream can tell you that an item has been deleted and give you its previous state, but it doesn't tell you who initiated the deletion. The person who last modified an item isn't necessarily the person who subsequently removes it.

We can't derive the context of an operation from its effect on the database. A colleague of mine spent quite a bit of time working through the codebase to deal with attribution, particularly in our asynchronous workflows.

Even the question of where a change originated is somewhat ambiguous. A user might click a button in the web application that starts a background job which takes half an hour to run. When that job eventually changes something, I'm not sure that attributing the operation to the web application rather than the system is particularly useful. Who initiated a change, what actually carried it out and where it originated are three different questions.

The source of a change and a free-text reason are both exposed as optional top-level parameters in our write APIs. I wanted to leave customers some flexibility to provide their own context.

Some time later, a colleague implemented a tenant-level setting allowing customers to make the reason mandatory. The validation happens at the point where a write is requested rather than in the audit system itself. It was something I'd imagined we would want to do when I first designed the feature and then forgotten about. He implemented it on his own (with Claude, of course). We hadn't even had a conversation about it.

## Working with asynchronous data

In our development environment we run integration test suites in parallel, which can generate thousands of writes to DynamoDB in a short period of time. Initially I had a single Lambda worker consuming the audit SQS queue.

At one point a colleague asked me why the audit log wasn't working. I panicked a little. I looked at the queue in AWS and found that the oldest messages in it were about two hours old.

I changed one setting in our OpenTofu configuration to allow up to 20 workers to consume the queue concurrently. Since then I haven't seen messages more than a few seconds old under that workload. For an audit history which doesn't need to be updated instantaneously, I'm happy with that.

I don't think we need to overengineer things just because we have LLMs now.

Using Athena has the disadvantage that queries over larger volumes of audit data can take tens of seconds, but the whole thing is remarkably cheap to operate. It also makes testing somewhat tedious. I added a few integration tests, but I can't simply make a change and check the result. I have to wait for the data to make its way through the system, and then poll AWS to wait for the Athena query to complete. I'm not a fan of this, but it works.

## Implementing the feature with Claude

A particularly interesting part of the implementation was exposing the history of an individual record. I could filter the data in Athena to get the relevant entries, but some of the information needed to display that history might no longer exist in the application today.

Claude had no problem implementing something that worked with the current state of the system. I had to think about what would happen when, for example, a field being referred to in the history was no longer part of the schema. It's a distinction that matters to the product, even if the code looks perfectly reasonable when you're testing it with data that still exists.

I vibe-coded the entire UI with Claude. It's essentially a big table and it works. I find parts of its implementation quite difficult to read, though, which bothers me even if I'm pleased with how quickly I got it working.

There are attributes on our objects that aren't particularly interesting to a customer looking at an audit log (the tenant ID, for example). I wanted a reusable way of maintaining a denylist of those attributes. What Claude kept doing instead was finding new resource types in the codebase and adding more copies of essentially the same filtering code. It took me several attempts to get it to stop duplicating the logic.

This was especially frustrating because the whole point of my design was to avoid having to write auditing code every time we introduced a new resource. Claude was reintroducing a variation of the very problem I'd designed the system to avoid.

A fair amount of the time I spent polishing the feature involved asking Claude to simplify the code. Having something that works makes it tempting to move on to the next feature, but this is code we're going to have to work with for a long time.

Most of the things I like about this feature are the result of architectural decisions I made: where to capture the data, what to store, how to query it and how to manage its retention. The fact that Claude can implement those decisions so quickly makes it even more important to get them right in the first place.

I'm quite proud of the design. I'm not particularly proud of all the code, which is a somewhat unusual thing to say about a feature I built.
