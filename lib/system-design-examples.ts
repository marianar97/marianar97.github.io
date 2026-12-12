// A step can traverse multiple arrows, in order, before the next explanation.
export type Step = {
  text: string;
  path?: string[];
  reverse?: boolean;
  parallel?: boolean;
  // Short labels show what each component currently holds or does.
  nodes?: Record<string, string>;
  queue?: string;
  totals?: { A: number; B: number };
  message?: string;
  direction?: "send" | "receive";
};

export type Example = { label: string; source?: string; steps: Step[] };

function balance(weight: number): Step[] {
  const totals = { A: 0, B: 0 };
  return Array.from({ length: 6 }, (_, i) => {
    const server = i % (weight + 1) < weight ? "A" : "B";
    totals[server]++;
    const text =
      i === 5
        ? `After six requests, A has handled ${totals.A} and B has handled ${totals.B}.`
        : weight === 1
          ? `Request ${i + 1} goes to ${server}. The servers take turns.`
          : `Request ${i + 1} goes to ${server}. A gets two turns for every one B gets.`;
    return { text, path: ["incoming", server], totals: { ...totals } };
  });
}

export const balancing: Example[] = [
  { label: "Round robin", steps: balance(1) },
  { label: "Weighted 2:1", steps: balance(2) },
];

const api = [
  {
    path: ["api"],
    text: "The client asks for a profile. The request reaches the load balancer.",
  },
  {
    path: ["app"],
    text: "The load balancer passes the request to one app server.",
  },
];

export const reads: Example[] = [
  {
    label: "Cache miss",
    steps: [
      ...api,
      {
        path: ["cache"],
        text: "The server checks the cache. This profile isn’t there yet.",
      },
      {
        path: ["database"],
        text: "The server reads the database and caches the profile for next time.",
      },
    ],
  },
  {
    label: "Cache hit",
    steps: [
      ...api,
      {
        path: ["cache"],
        text: "The cache has the profile. The server can skip the database.",
      },
    ],
  },
  {
    label: "Static file",
    steps: [
      {
        path: ["cdn"],
        text: "The browser requests a profile photo from the nearest CDN edge.",
      },
      {
        path: ["cdn"],
        reverse: true,
        text: "The edge has a fresh copy. It serves the photo without calling the app.",
      },
    ],
  },
];

export const connections: Example[] = [
  {
    label: "Polling",
    steps: [
      {
        direction: "send",
        message: "Check for messages",
        text: "Your phone asks for new messages every five seconds.",
      },
      {
        direction: "receive",
        message: "Nothing new",
        text: "The server answers immediately. Nothing has arrived yet.",
      },
      {
        message: "Message arrives",
        text: "A message arrives just after the check. It waits for the next poll.",
      },
      {
        direction: "send",
        message: "Check again",
        text: "Five seconds after the first check, your phone asks again.",
      },
      {
        direction: "receive",
        message: "New message",
        text: "Your phone finally gets the message, almost five seconds late.",
      },
    ],
  },
  {
    label: "Long polling",
    steps: [
      {
        direction: "send",
        message: "Check for messages",
        text: "Your phone asks for new messages.",
      },
      {
        message: "Request stays open",
        text: "The server waits to reply until a message arrives or the request times out.",
      },
      {
        message: "Message arrives",
        text: "A new message arrives while the request is still open.",
      },
      {
        direction: "receive",
        message: "New message",
        text: "The server replies with the message, completing the request.",
      },
      {
        direction: "send",
        message: "Check again",
        text: "Your phone immediately opens another request to wait for the next one.",
      },
    ],
  },
  {
    label: "SSE",
    steps: [
      {
        direction: "send",
        message: "Open stream",
        text: "Your phone opens an HTTP stream for new messages.",
      },
      {
        direction: "receive",
        message: "First message",
        text: "The server sends the first message down the stream.",
      },
      {
        message: "Stream stays open",
        text: "The response stays open. Your phone doesn’t have to ask again.",
      },
      {
        direction: "receive",
        message: "Second message",
        text: "The server pushes a second message over the same stream.",
      },
      {
        direction: "receive",
        message: "Third message",
        text: "All three messages travel one way. A reply needs a separate request.",
      },
    ],
  },
  {
    label: "WebSockets",
    steps: [
      {
        direction: "send",
        message: "Request upgrade",
        text: "Your phone asks the server to open a WebSocket.",
      },
      {
        direction: "receive",
        message: "Upgrade accepted",
        text: "The server accepts. Both sides can now send messages.",
      },
      {
        direction: "receive",
        message: "New message",
        text: "A message arrives on the open connection.",
      },
      {
        direction: "send",
        message: "Your reply",
        text: "You reply over the very same connection.",
      },
      {
        direction: "receive",
        message: "Read receipt",
        text: "The server pushes a read receipt. Either side can speak next.",
      },
    ],
  },
];

// A return trip traverses the same arrows in reverse order.
function gateway(route: string, service: string, edge: string): Example {
  return {
    label: route,
    steps: [
      {
        path: ["incoming"],
        nodes: { "API gateway": "Check token" },
        text: `The client requests ${route}. The gateway checks the access token.`,
      },
      {
        path: [edge],
        nodes: { [service]: "Selected" },
        text: `The path matches ${service}. Only that service receives the request.`,
      },
      {
        path: [edge, "incoming"],
        reverse: true,
        nodes: { Client: "200 OK" },
        text: `The gateway passes the ${service.toLowerCase()} response back to the client.`,
      },
    ],
  };
}

const gateways: Example[] = [
  gateway("/messages", "Messages", "A"),
  gateway("/profiles", "Profiles", "B"),
  {
    label: "No token",
    steps: [
      {
        path: ["incoming"],
        nodes: { "API gateway": "No token" },
        text: "The client requests /messages without an access token.",
      },
      {
        path: ["incoming"],
        reverse: true,
        nodes: { Client: "401", "API gateway": "Rejected" },
        text: "The gateway returns 401. Neither service receives the request.",
      },
    ],
  },
];

const profile = {
  path: ["incoming"],
  text: "The client asks the API for profile 72.",
};
const cache: Example[] = [
  {
    label: "First read",
    steps: [
      profile,
      {
        path: ["A"],
        nodes: { Cache: "Miss" },
        text: "The API looks up profile 72. The cache has no copy yet.",
      },
      {
        path: ["B"],
        nodes: { Database: "Read 72" },
        text: "On a miss, the API has to read the database.",
      },
      {
        path: ["B"],
        reverse: true,
        nodes: { "Profile API": "Profile 72" },
        text: "The database returns the profile to the API.",
      },
      {
        path: ["A"],
        nodes: { Cache: "Saved" },
        text: "The API stores a copy under the same key for the next request.",
      },
      {
        path: ["incoming"],
        reverse: true,
        nodes: { Cache: "Saved", Client: "Profile 72" },
        text: "The client gets the profile. Try the next read with the cache filled.",
      },
    ],
  },
  {
    label: "Next read",
    steps: [
      { ...profile, nodes: { Cache: "Saved" } },
      {
        path: ["A"],
        nodes: { Cache: "Hit" },
        text: "The API finds profile 72 in the cache.",
      },
      {
        path: ["A", "incoming"],
        reverse: true,
        nodes: { Client: "Profile 72", Cache: "Hit" },
        text: "The cached copy reaches the client without a database read.",
      },
    ],
  },
];

function updateUser(id: number): Example {
  const key = id <= 50 ? "A" : "B";
  const shard = `Shard ${key}`,
    replica = `Replica of ${key}`;
  return {
    label: `User ${id}`,
    steps: [
      {
        nodes: { [shard]: `User ${id}` },
        text: `User ${id} falls in the ${id <= 50 ? "1–50" : "51–100"} range. The write goes to shard ${key}.`,
      },
      {
        nodes: { [shard]: "Version 2", [replica]: "Version 1" },
        text: "The new profile is on the primary. A read from its replica still returns the old one.",
      },
      {
        path: [key],
        nodes: { [shard]: "Version 2", [replica]: "Copying…" },
        text: `Shard ${key} sends the change to its own replica. The other shard is untouched.`,
      },
      {
        nodes: { [shard]: "Version 2", [replica]: "Version 2" },
        text: "The replica has caught up. Both copies now return the new profile.",
      },
    ],
  };
}

function fifo(burst: boolean): Example {
  // Oldest first. Each step adds one job at the back or takes one from the front.
  const states = burst
    ? ["A", "AB", "ABC", "BC", "C", ""]
    : ["A", "", "B", "", "C", ""];
  const steps = states.map((queue, i) => {
    const before = states[i - 1] ?? "";
    const adding = queue.length > before.length;
    const job = adding ? queue.at(-1) : before[0];
    const text = adding
      ? before
        ? `Job ${job} joins the back of the queue. ${before[0]} is still first.`
        : `The producer adds job ${job} to the empty queue.`
      : queue
        ? `The worker takes ${job}. Job ${queue[0]} is next in line.`
        : `The worker takes ${job}. The queue is empty.`;
    return {
      queue,
      path: [adding ? "enqueue" : "dequeue"],
      text,
      nodes: adding
        ? { Producer: `Job ${job}`, Worker: burst ? "Busy" : "Ready" }
        : { Worker: `Job ${job}`, Producer: "Idle" },
    };
  });
  return { label: burst ? "Traffic burst" : "Steady traffic", steps };
}

const imageRequest = {
  path: ["first"],
  text: "The browser asks a nearby edge server for a photo.",
};
const fromEdge = {
  path: ["first"],
  reverse: true,
  nodes: { "CDN edge": "Cached", Browser: "Photo" },
  text: "The edge sends the photo to the browser.",
};
const cdn: Example[] = [
  {
    label: "First visit",
    steps: [
      imageRequest,
      {
        path: ["second"],
        nodes: { "CDN edge": "Miss" },
        text: "This edge has no copy. It asks the origin for the photo.",
      },
      {
        path: ["second"],
        reverse: true,
        nodes: { "CDN edge": "Cached" },
        text: "The origin sends the photo back. The edge keeps a copy.",
      },
      fromEdge,
    ],
  },
  {
    label: "Repeat visit",
    steps: [
      { ...imageRequest, nodes: { "CDN edge": "Hit" } },
      {
        ...fromEdge,
        text: "The copy is still fresh. The edge serves it without a trip to the origin.",
      },
    ],
  },
];

const upload: Example = {
  label: "Upload a video",
  steps: [
    {
      path: ["url"],
      nodes: { API: "Check access" },
      text: "The client asks the API for permission to upload a video.",
    },
    {
      path: ["url"],
      reverse: true,
      nodes: { Client: "Signed URL" },
      text: "The API returns a short-lived URL for the upload.",
    },
    {
      path: ["file"],
      nodes: { "Blob store": "Upload" },
      text: "The client sends the video directly to storage. The API never carries the file.",
    },
    {
      path: ["file"],
      reverse: true,
      nodes: { "Blob store": "Saved", Client: "Done" },
      text: "Storage confirms the upload. The client can now refer to the saved video.",
    },
  ],
};

const publish = {
  path: ["publish"],
  nodes: { "Order placed": "Published" },
  text: "The order service publishes one event to the topic.",
};
const fanOut = {
  path: ["email", "stock", "analytics"],
  parallel: true,
  text: "The broker sends a copy to each subscriber at the same time.",
};
const events: Example[] = [
  {
    label: "All ready",
    steps: [
      publish,
      fanOut,
      {
        nodes: { Email: "Sent", Inventory: "Updated", Analytics: "Counted" },
        text: "Each subscriber handles its copy independently. The order service publishes only once.",
      },
    ],
  },
  {
    label: "Slow email",
    steps: [
      publish,
      fanOut,
      {
        nodes: {
          Email: "Sending…",
          Inventory: "Updated",
          Analytics: "Counted",
        },
        text: "Email is still sending. Inventory and analytics have already finished.",
      },
      {
        nodes: { Email: "Sent", Inventory: "Updated", Analytics: "Counted" },
        text: "The email finally arrives. The three views of the order now agree.",
      },
    ],
  },
];

const submit: Step[] = [
  { path: ["submit"], text: "The client asks the API to transcode a video." },
  {
    path: ["queue"],
    nodes: { Queue: "Job 42" },
    text: "The API puts job 42 on the queue.",
  },
  {
    path: ["id"],
    nodes: { Client: "ID 42", Queue: "Job 42" },
    text: "The client gets an ID and can leave before the work finishes.",
  },
  {
    path: ["work"],
    nodes: { Worker: "Job 42" },
    text: "A worker takes job 42 and starts processing the video.",
  },
];
const save = {
  path: ["save"],
  nodes: { Database: "Done" },
  text: "The worker saves the result and marks job 42 as complete.",
};
const asyncJobs: Example[] = [
  { label: "Success", steps: [...submit, save] },
  {
    label: "Worker fails",
    steps: [
      ...submit,
      {
        nodes: { Worker: "Stopped", Queue: "Leased" },
        text: "The worker stops before acknowledging the job. Its lease is still active.",
      },
      {
        nodes: { Queue: "Job 42" },
        text: "The lease expires. Job 42 becomes available again.",
      },
      {
        path: ["work"],
        nodes: { Worker: "Retry 42" },
        text: "Another worker picks up the same job ID and retries it.",
      },
      save,
    ],
  },
];

const rooms: Example[] = [
  {
    label: "Both online",
    steps: [
      {
        path: ["toA", "toB"],
        parallel: true,
        text: "Both servers have listeners in the room. The broker sends a copy to each.",
      },
      {
        path: ["phoneA", "phoneB"],
        parallel: true,
        nodes: { "Phone A": "Received", "Phone B": "Received" },
        text: "Each server pushes the message down its own open connection.",
      },
    ],
  },
  {
    label: "B offline",
    steps: [
      {
        path: ["toA"],
        nodes: { "Phone B": "Offline" },
        text: "Phone B disconnected. Server B has no other listeners and left the topic.",
      },
      {
        path: ["phoneA"],
        nodes: { "Phone A": "Received", "Phone B": "Offline" },
        text: "Only A gets the live message. B needs history to catch up after reconnecting.",
      },
    ],
  },
];

const delivery: Example = {
  label: "Follow a message",
  steps: [
    {
      path: ["first"],
      nodes: { Server: "Routed" },
      text: "Your friend sends a message. The system finds the server holding your connection.",
    },
    {
      path: ["second"],
      nodes: { Client: "Received" },
      text: "That server writes the message to your open connection. Your phone displays it.",
    },
  ],
};

const routing: Example[] = [
  {
    label: "Polling",
    source: "Database",
    steps: [
      {
        path: ["phoneB", "toB"],
        reverse: true,
        nodes: { "Phone B": "Checking" },
        text: "Phone B asks for updates. Server B queries the database.",
      },
      {
        path: ["toB", "phoneB"],
        nodes: { "Phone B": "Received" },
        text: "The message travels back to the phone that asked for it.",
      },
    ],
  },
  {
    label: "Consistent hashing",
    source: "Router",
    steps: [
      {
        nodes: { Router: "Hash ID", "Server B": "Assigned" },
        text: "The router hashes the recipient’s ID. That ID maps to server B.",
      },
      {
        path: ["toB"],
        nodes: { "Server B": "Assigned" },
        text: "Only server B receives the message. It looks up the open connection.",
      },
      {
        path: ["phoneB"],
        nodes: { "Phone B": "Received" },
        text: "Server B pushes the message to phone B without waiting for a poll.",
      },
    ],
  },
  { label: "Pub/sub", source: "Room topic", steps: rooms[0].steps },
];

export const lessons: Record<string, { title: string; examples: Example[] }> = {
  "load-balancer": { title: "Route six requests", examples: balancing },
  "api-gateway": { title: "Route an API request", examples: gateways },
  cache: { title: "Look up a profile", examples: cache },
  database: {
    title: "Write to a shard",
    examples: [updateUser(72), updateUser(18)],
  },
  "message-queues": {
    title: "Process jobs in order",
    examples: [fifo(true), fifo(false)],
  },
  cdn: { title: "Fetch a photo", examples: cdn },
  "blob-storage": { title: "Upload a video", examples: [upload] },
  "read-heavy": { title: "Follow a read request", examples: reads },
  "event-driven": { title: "Deliver an order event", examples: events },
  "async-jobs": { title: "Run a background job", examples: asyncJobs },
  "live-connections": { title: "Broadcast a chat message", examples: rooms },
  "real-time": { title: "Follow a message", examples: [delivery] },
  protocols: { title: "Compare client connections", examples: connections },
  routing: { title: "Compare update routing", examples: routing },
};
