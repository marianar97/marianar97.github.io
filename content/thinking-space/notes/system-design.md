---
title: System Design
date: 2026-12-05
subtitle: Primitives, patterns, and a closer look at real-time updates
---

# System Design

How does a message get from one phone to another? Let’s look at the [primitives](#primitives), the [patterns](#patterns) they form, and how a [real-time update](#real-time-updates) reaches the right phone.

<div id="system-design-primitives"></div>

## Primitives

Each primitive handles one part of the system’s work, like routing a request, storing a message, or delivering a file.

### Load balancer

When one server can’t handle all the traffic, we can add more servers. A load balancer decides which one gets each incoming request.

<figure data-diagram="load-balancer">
  <figcaption>Compare six requests with equal weights and with twice the weight on server A.</figcaption>
</figure>

What does the load balancer need to know to make that decision?

- **Layer 4** uses transport information like IP addresses and ports. It works well for raw TCP or UDP traffic and adds little overhead.
- **Layer 7** can inspect the HTTP request. It can route by URL path, headers, or cookies and handle TLS termination.

If both servers are healthy, which one gets the next request?

- **Round Robin** takes turns. Four requests go to A, B, A, B.
- **Weighted Round Robin** gives each server a share based on its weight. If A has twice the weight of B, it gets four out of every six requests.
- **Least Connections** picks the server with fewer open connections. If A has 20 and B has 5, B gets the next connection.
- **Least Response Time** favors the server that has been responding faster.
- **IP Hash** uses the client’s IP address to send repeat requests to the same server. This can keep a session together, but many clients sharing an IP can overload one server.

Health checks keep traffic away from failed servers. Run a redundant pair of load balancers so the balancer itself doesn’t become a single point of failure.

### API gateway

A client can use one API to read a message or open a profile. The gateway looks at the request path to decide which service should handle it.

<figure data-diagram="api-gateway">
  <figcaption>Try both paths, then remove the token. Does either service see the request?</figcaption>
</figure>

The two decisions can happen on the same request. A [load balancer](#load-balancer) picks **which gateway instance** receives it. That gateway picks **which service** handles it.

The gateway is a natural place to handle authentication, rate limits, and request validation once for all services. The cost is an extra hop on every request.

### Cache

If thousands of people open the same profile, why read it from the database thousands of times? A cache keeps a copy of frequently read data in a faster layer, usually memory.

<figure data-diagram="cache">
  <figcaption>Which trip disappears when the API reads the same profile a second time?</figcaption>
</figure>

- **Filling the cache.** With cache-aside, the API checks the cache first. On a hit, it returns the saved profile. On a miss, it reads the database and saves a copy for next time.
- **Keeping it fresh.** Set a time to live (TTL) or delete the key on a write. With write-through, writes reach storage before we acknowledge them. With write-behind, storage catches up later.
- **Making room.** Evict the least recently used (LRU), least frequently used (LFU), or oldest entry (FIFO).

A single popular key can overload one cache server. If that key expires, many requests can hit the database at once. This is a *cache stampede*. A cold cache after a restart can put similar pressure on the database.

### Database

The database holds persistent state so application servers can stay stateless. Start with the queries the application needs to answer.

| Model | When to use it |
| --- | --- |
| Relational (SQL) | A good default for structured data, joins, and ACID transactions such as payments or bookings. |
| Key-value | Look up a value by a known key. |
| Document | Read a JSON-like document whose fields can vary. |
| Wide-column | Group rows by partition key for write-heavy workloads like time series. |
| Columnar | Scan a few columns across a large dataset for analytics. |

Indexes speed up reads at the cost of extra work on writes. Denormalizing data can save a join, but a single change may require updating several documents.

Two decisions matter as the database grows.

- **Sharding** splits data across machines. A poor shard key can send most requests to one partition. Joins across shards also become more expensive.
- **Replication** keeps copies on multiple machines. A replica that lags behind can return stale data. During a network partition, the CAP trade-off is between consistency and availability.

<figure data-diagram="database">
  <figcaption>Sharding determines where a write goes. Replication determines when another copy sees it.</figcaption>
</figure>

### Message queues

A producer can leave work for a consumer to pick up later. The queue absorbs traffic spikes and lets the user move on while a worker sends an email, generates a report, or encodes a video.

<figure data-diagram="message-queues">
  <figcaption>A, B and C leave in the same order they arrived. Compare how many jobs wait during a burst and during steady traffic.</figcaption>
</figure>

- **Queue** (SQS, RabbitMQ). One [worker](#async-jobs-and-workers) handles a message and acknowledges it so the queue can remove it.
- **Stream or log** (Kafka). The system retains events so several consumers can read and replay them independently.

With at-least-once delivery, a worker may see the same message twice. Make the operation idempotent so retrying has the same effect as running it once. Retry failures with backoff and move repeated failures to a dead-letter queue. For ordered processing, pay attention to the scope of the guarantee, such as one Kafka partition or a FIFO message group.

### CDN

A content delivery network (CDN) caches images, video, JavaScript, and CSS at locations close to users. This reduces latency across regions and takes read traffic off the origin.

<figure data-diagram="cdn">
  <figcaption>The first request for an image can reach the origin. The edge serves later requests while the cached copy is fresh.</figcaption>
</figure>

To keep cached files fresh, set a TTL and give each new version a unique name like `app.3f9a.js`. Purge the cache for urgent changes.

### Blob storage

Store large files such as videos, images, and backups as objects. Keep the owner, URL, and size in the [database](#database).

<figure data-diagram="blob-storage">
  <figcaption>The API returns a presigned URL. The client uses it to upload the video directly to storage.</figcaption>
</figure>

Replacing a whole object for every small edit gets expensive. Keep frequently changing fields in the database.

<div id="system-design-patterns"></div>

## Patterns

A pattern combines primitives to solve a recurring problem. For example, what happens when a million people request the same page?

<div id="read-heavy"></div>

### Read-heavy systems

A URL shortener might serve the same redirect millions of times. A social feed might show one post to millions of readers. Computing the result on every read can overwhelm the database.

**Compute once and serve copies.** Precompute expensive results on writes or in a background job. Serve static content from a [CDN](#cdn), keep hot data in a [cache](#cache), and spread reads across [database replicas](#database).

<figure data-diagram="read-heavy">
  <figcaption>Follow each request to see when the app needs the database and when it can skip it.</figcaption>
</figure>

Where does this break down? Writing a celebrity’s post into every follower’s feed is expensive. A hybrid feed can prepare most posts on write and merge posts from high-follower accounts on read.

<div id="event-driven"></div>

### Event-driven systems

An order triggers an email, an inventory update, and an analytics event. If the order service calls each consumer directly, it has to know about all three and wait for each response.

**Publish one event.** A [message broker](#message-queues) connects the producer to independent consumers. A pub/sub topic (SNS, Redis Pub/Sub) delivers the event to subscribers. A log like Kafka also lets consumers replay it.

<figure data-diagram="event-driven">
  <figcaption>One order triggers three independent actions. Each subscriber receives a copy of the same event.</figcaption>
</figure>

Consumers finish at different times, so their views of the order can temporarily disagree. A correlation ID helps trace the same order across services.

<div id="async-jobs"></div>

### Async jobs and workers

Video transcoding, image processing, and bulk imports can take longer than a client is willing to wait for a response.

**Acknowledge the request and process it later.** Return a job ID right away. Put the work on a [queue](#message-queues) and keep the job’s status and result location in the [database](#database).

<figure data-diagram="async-jobs">
  <figcaption>Watch job 42 when the worker fails. The client keeps its ID while another worker retries the job.</figcaption>
</figure>

If a worker stops responding, a lease or visibility timeout lets another worker pick up the job. The client can poll for progress or receive [live updates](#real-time-updates).

<div id="real-time"></div>

### Live connections

In chat, live comments, collaborative editors, and ride tracking, a client needs to know when something changes. Asking repeatedly wastes requests when nothing happens and leaves the screen stale between requests.

**Keep a connection open.** The [load balancer](#load-balancer) can favor servers with fewer connections. A [pub/sub service](#message-queues) routes updates to the servers holding those connections. If a server fails, clients reconnect and fetch missed updates from the [database](#database).

<figure data-diagram="live-connections">
  <figcaption>The broker sends updates to servers subscribed to the room. Each server forwards them over its open connections.</figcaption>
</figure>

<div id="pattern-deep-dives"></div>

## Real-time updates

Suppose I send you a message. Your phone has an open connection to one server, but my message might arrive at another. We have two problems to solve.

<figure data-diagram="real-time">
  <figcaption>A message travels in two steps. It has to reach the right server and then cross the open connection to your phone.</figcaption>
</figure>

1. [How does the server update your phone?](#client-connections)
2. [How does my message reach the right server?](#routing-updates)

<div id="1-updates-from-server-to-clients-connection-protocols"></div>

### Client connections

Choose a protocol based on how long the client can wait and which side needs to send data.

| Protocol | When to use it |
| --- | --- |
| [Simple polling](#simple-polling) | A few seconds of delay are fine. |
| [Long polling](#long-polling) | Updates are infrequent but should arrive quickly. |
| [SSE](#server-sent-events) | The server streams frequent updates to the client. |
| [WebSockets](#websockets) | Both sides send frequent updates. |

<figure data-diagram="protocols">
  <figcaption>Time runs from top to bottom. Compare which side sends each message and when the phone has to ask again.</figcaption>
</figure>

#### Simple polling

The client sends an HTTP request every few seconds. If the interval is five seconds, a message that arrives just after a request waits almost five seconds for the next one.

Polling is simple and stateless. Shorter intervals reduce the delay but use more bandwidth, even when there’s nothing new.

#### Long polling

1. The client asks for updates.
2. The server holds the request open until new data arrives or the request times out.
3. The server responds and the client immediately asks again.

This works over standard HTTP and needs little extra infrastructure. The server has to handle many open requests, and each response costs another HTTP round trip to reestablish the connection.

<div id="sse-server-sent-events"></div>

#### Server-sent events

The client opens one HTTP stream. The server sends a chunk whenever new data arrives and keeps the stream open. An AI chat app can show tokens as the model generates them.

Browsers support server-sent events (SSE) through `EventSource` and reconnect automatically. The stream is one-way. With HTTP/1.1, browser limits on connections per domain can become a problem across tabs.

#### WebSockets

The client starts a handshake over HTTP. Once the connection upgrades, either side can send messages without waiting for the other. This makes WebSockets useful for games and collaborative editors.

Low latency in both directions comes with state on the server. The load balancer needs to support long-lived connections, and clients need a way to reconnect if a server crashes.

<div id="2-updates-from-source-to-server-pull-and-push"></div>

### Routing updates

Now we need to get the message to the server that can deliver it. The choice depends on where we keep track of who’s listening.

| Approach | Where the state lives |
| --- | --- |
| [Polling](#pulling-via-polling) | The database stores updates for clients to fetch. |
| [Consistent hashing](#consistent-hashing) | Each server owns a subset of client connections. |
| [Pub/sub](#pubsub) | A broker tracks which servers subscribe to each topic. |

<figure data-diagram="routing">
  <figcaption>Watch who starts the exchange and which phones receive the update. Polling starts at the phone. The two push examples start at the source.</figcaption>
</figure>

#### Pulling via polling

When the client polls, any server can query the database for messages after the last one the client saw and return them. All the state lives in the database.

This is the simplest option if a little latency is acceptable. Frequent polls for infrequent updates create a lot of empty database reads.

<div id="pushing-via-consistent-hashing"></div>

#### Consistent hashing

Use the same rule to assign a client to a server and to route new messages to that server.

1. Hash the recipient’s ID to find the server responsible for their connection.
2. Send the message to that server.
3. Look up the open connection and write the message to it.

Consistent hashing limits how many clients need to move when servers join or leave. The servers must agree on the routing information, often through a coordination service like ZooKeeper. If a server fails, its clients still need to reconnect.

<div id="pushing-via-pubsub"></div>

#### Pub/sub

For a group chat, a single message may need to reach people connected to many different servers.

1. When a client joins, its server subscribes to the room’s topic and records which local connections belong to the room.
2. The sender publishes a message to that topic.
3. The broker broadcasts it to every subscribed server. Each server forwards it to the clients in the room.

This lets the load balancer distribute connections freely. The broker adds a hop and can become a bottleneck or a single point of failure. A popular topic can also create many connections between brokers and servers.

A subscription tells us which servers are listening. It doesn’t tell us whether your phone stayed connected long enough to receive my message. That’s why chat apps also keep a message history. When your phone reconnects, it can ask for everything it missed.
