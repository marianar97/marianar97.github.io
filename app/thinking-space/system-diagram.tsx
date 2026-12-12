import type { ReactNode } from "react";
import styles from "./system-diagram.module.css";

// Positions are measured from the center of each node.
function box(x: number, y: number, width: number, text: string) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-width / 2} y={-19} width={width} height={38} />
      <text y={5}>{text}</text>
    </g>
  );
}

function storage(x: number, y: number, text: string, detail?: string) {
  const r = detail ? 60 : text === "Cache" ? 34 : 47;
  const h = detail ? 25 : 21;
  return (
    <g
      transform={`translate(${x} ${y})`}
      className={text === "Cache" ? styles.cache : styles.storage}
    >
      <path d={`M${-r} ${-h}v${2 * h}a${r} 7 0 0 0 ${2 * r} 0v${-2 * h}Z`} />
      <ellipse cy={-h} rx={r} ry={7} />
      <text y={detail ? 1 : 8}>{text}</text>
      {detail && (
        <text y={18} className={styles.detail}>
          {detail}
        </text>
      )}
    </g>
  );
}

function label(x: number, y: number, text: string) {
  return (
    <text className={styles.label} x={x} y={y}>
      {text}
    </text>
  );
}

function drawing(name: string, small: boolean) {
  const width = small ? 284 : 540;
  const marker = `arrow-${name}-${width}`;
  const arrow = (d: string) => (
    <path className={styles.arrow} d={d} markerEnd={`url(#${marker})`} />
  );
  function chart(height: number, description: string, content: ReactNode) {
    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={description}
        className={small ? styles.compact : styles.wide}
      >
        <defs>
          <marker
            id={marker}
            markerWidth="7"
            markerHeight="7"
            refX="7"
            refY="3.5"
            orient="auto"
            markerUnits="userSpaceOnUse"
          >
            <path d="M0 0L7 3.5L0 7Z" fill="#696969" />
          </marker>
        </defs>
        {content}
      </svg>
    );
  }

  // On narrow screens, turn the main flow downward so the type stays legible.
  function split(
    description: string,
    middle: string,
    a: string,
    b: string,
    top?: string,
    bottom?: string,
  ) {
    const stores = name === "cache";
    const destination = (x: number, y: number, title: string) =>
      stores ? storage(x, y, title) : box(x, y, 110, title);
    return small
      ? chart(
          218,
          description,
          <>
            {box(142, 23, 94, "Client")}
            {arrow("M142 42V68")}
            {box(142, 87, 132, middle)}
            {arrow(`M125 106 C125 134 69 128 69 ${stores ? 155 : 164}`)}
            {arrow(`M159 106 C159 134 215 128 215 ${stores ? 155 : 164}`)}
            {top && label(74, 139, top)}
            {bottom && label(210, 139, bottom)}
            {destination(69, 183, a)}
            {destination(215, 183, b)}
          </>,
        )
      : chart(
          146,
          description,
          <>
            {box(51, 73, 86, "Client")}
            {arrow("M94 73H155")}
            {box(219, 73, 128, middle)}
            {arrow(`M283 65 C327 65 345 36 ${stores ? 442 : 421} 36`)}
            {arrow(`M283 81 C327 81 345 110 ${stores ? 429 : 421} 110`)}
            {top && label(356, 45, top)}
            {bottom && label(356, 107, bottom)}
            {destination(476, 36, a)}
            {destination(476, 110, b)}
          </>,
        );
  }

  function chain(
    description: string,
    first: string,
    middle: string,
    last: string,
    left: string,
    right: string,
  ) {
    return small
      ? chart(
          202,
          description,
          <>
            {box(142, 23, 122, first)}
            {arrow("M142 42V82")}
            {label(205, 66, left)}
            {box(142, 101, 122, middle)}
            {arrow("M142 120V160")}
            {label(205, 144, right)}
            {box(142, 179, 122, last)}
          </>,
        )
      : chart(
          86,
          description,
          <>
            {box(56, 43, 102, first)}
            {arrow("M107 43H213")}
            {label(160, 33, left)}
            {box(270, 43, 114, middle)}
            {arrow("M327 43H433")}
            {label(380, 33, right)}
            {box(484, 43, 102, last)}
          </>,
        );
  }

  switch (name) {
    case "load-balancer":
      return split(
        "A load balancer routes a client request to server A or server B.",
        "Load balancer",
        "Server A",
        "Server B",
      );
    case "api-gateway":
      return split(
        "The API gateway routes /messages to Messages and /profiles to Profiles.",
        "API gateway",
        "Messages",
        "Profiles",
        "/messages",
        "/profiles",
      );
    case "cache":
      return split(
        "The profile API checks the cache before querying the database on a miss.",
        "Profile API",
        "Cache",
        "Database",
        "check first",
        "on a miss",
      );
    case "database": {
      const a = small ? 63 : 92;
      const b = width - a;
      return chart(
        164,
        "Shard A holds users 1 through 50. Shard B holds users 51 through 100. Each has its own replica.",
        <>
          {storage(a, 40, "Shard A", "Users 1–50")}
          {arrow(`M${a + 60} 40H${b - 60}`)}
          {!small && label(270, 31, "replicate")}
          {storage(b, 40, "Replica of A", "Users 1–50")}
          {storage(a, 124, "Shard B", "Users 51–100")}
          {arrow(`M${a + 60} 124H${b - 60}`)}
          {!small && label(270, 115, "replicate")}
          {storage(b, 124, "Replica of B", "Users 51–100")}
        </>,
      );
    }
    case "message-queues": {
      const description =
        "A producer adds job C behind jobs A and B. The worker takes job A first.";
      return small
        ? chart(
            270,
            description,
            <>
              {box(142, 23, 120, "Producer")}
              {arrow("M142 42V78")}
              {label(194, 64, "enqueue")}
              {box(142, 97, 50, "C")}
              {box(142, 135, 50, "B")}
              {box(142, 173, 50, "A")}
              {arrow("M142 192V228")}
              {label(194, 214, "dequeue")}
              {box(142, 247, 120, "Worker")}
            </>,
          )
        : chart(
            86,
            description,
            <>
              {box(56, 43, 102, "Producer")}
              {arrow("M107 43H207")}
              {label(157, 33, "enqueue")}
              {box(228, 43, 42, "C")}
              {box(270, 43, 42, "B")}
              {box(312, 43, 42, "A")}
              {arrow("M333 43H433")}
              {label(383, 33, "dequeue")}
              {box(484, 43, 102, "Worker")}
            </>,
          );
    }
    case "cdn":
      return chain(
        "The browser requests an image from the CDN edge. On a miss the edge requests it from the origin.",
        "Browser",
        "CDN edge",
        "Origin",
        "image",
        "on a miss",
      );
    case "blob-storage": {
      const x = small ? 51 : 76;
      const y = width - x;
      return chart(
        164,
        "The client gets a signed URL from the API and uploads a file directly to blob storage.",
        <>
          {box(x, 81, 82, "Client")}
          {box(y, 32, 94, "API")}
          {arrow(`M${x + 41} 72 C${width / 2} 72 ${width / 2} 32 ${y - 47} 32`)}
          {label(width / 2, 29, "1. Get URL")}
          {arrow(
            `M${x + 41} 90 C${width / 2} 90 ${width / 2} 130 ${y - 47} 130`,
          )}
          {label(width / 2, 143, "2. Upload")}
          {storage(y, 130, "Blob store")}
        </>,
      );
    }
    case "read-heavy": {
      const description =
        "The client requests static assets from the CDN and API data through a load balancer. App servers read from a cache or database.";
      return small
        ? chart(
            302,
            description,
            <>
              {box(142, 24, 92, "Client")}
              {arrow("M120 43 C120 63 65 63 65 92")}
              {arrow("M164 43 C164 63 215 63 215 92")}
              {label(64, 69, "static assets")}
              {label(216, 69, "API requests")}
              {box(65, 111, 116, "CDN / edge")}
              {box(215, 111, 130, "Load balancer")}
              {arrow("M215 130V161")}
              {box(215, 180, 118, "App servers")}
              {arrow("M188 199 C176 228 70 220 70 240")}
              {arrow("M233 199V240")}
              {storage(70, 268, "Cache")}
              {storage(233, 268, "Database")}
            </>,
          )
        : chart(
            182,
            description,
            <>
              {box(38, 65, 66, "Client")}
              {arrow("M71 55 C112 38 139 27 180 27")}
              {label(124, 31, "static assets")}
              {box(232, 27, 104, "CDN / edge")}
              {arrow("M71 75 C112 92 139 103 173 103")}
              {label(121, 107, "API requests")}
              {box(232, 103, 118, "Load balancer")}
              {arrow("M291 103H321")}
              {box(371, 103, 100, "App servers")}
              {arrow("M397 84 C421 68 436 60 454 60")}
              {arrow("M397 122 C418 136 424 147 441 147")}
              {storage(488, 60, "Cache")}
              {storage(488, 147, "Database")}
            </>,
          );
    }
    case "event-driven": {
      const description =
        "The order service publishes an Order placed event. The topic fans it out to email, inventory, and analytics.";
      return small
        ? chart(
            206,
            description,
            <>
              {box(142, 24, 128, "Order service")}
              {arrow("M142 43V80")}
              {label(203, 66, "publish")}
              {box(142, 99, 128, "Order placed")}
              {arrow("M118 118 C118 138 47 137 47 162")}
              {arrow("M142 118V162")}
              {arrow("M166 118 C166 138 237 137 237 162")}
              {box(47, 181, 84, "Email")}
              {box(142, 181, 86, "Inventory")}
              {box(237, 181, 84, "Analytics")}
            </>,
          )
        : chart(
            168,
            description,
            <>
              {box(69, 84, 126, "Order service")}
              {arrow("M132 84H208")}
              {label(170, 74, "publish")}
              {box(271, 84, 126, "Order placed")}
              {arrow("M334 74 C365 74 380 26 422 26")}
              {arrow("M334 84H422")}
              {arrow("M334 94 C365 94 380 142 422 142")}
              {box(478, 26, 112, "Email")}
              {box(478, 84, 112, "Inventory")}
              {box(478, 142, 112, "Analytics")}
            </>,
          );
    }
    case "async-jobs": {
      const description =
        "The client submits a job to the API and receives an ID. The API queues the job. A worker processes it and writes the status to a database.";
      return small
        ? chart(
            254,
            description,
            <>
              {box(54, 31, 94, "Client")}
              {arrow("M101 23H183")}
              {label(142, 15, "submit")}
              {arrow("M183 39H101")}
              {label(142, 57, "job ID")}
              {box(230, 31, 94, "API")}
              {arrow("M230 50V92")}
              {box(230, 111, 94, "Queue")}
              {arrow("M183 111H101")}
              {label(142, 102, "job")}
              {box(54, 111, 94, "Worker")}
              {arrow("M54 130V190")}
              {label(115, 163, "save status")}
              {storage(54, 218, "Database")}
            </>,
          )
        : chart(
            150,
            description,
            <>
              {box(49, 40, 86, "Client")}
              {arrow("M92 32H178")}
              {label(135, 20, "submit")}
              {arrow("M178 48H92")}
              {label(135, 67, "job ID")}
              {box(218, 40, 80, "API")}
              {arrow("M258 40H308")}
              {box(353, 40, 90, "Queue")}
              {arrow("M398 40H444")}
              {box(489, 40, 90, "Worker")}
              {arrow("M489 59V116H400")}
              {label(455, 106, "save status")}
              {storage(353, 116, "Database")}
            </>,
          );
    }
    case "live-connections": {
      const description =
        "The broker sends a room update to two subscribed servers. Each server pushes it to its connected phone.";
      return small
        ? chart(
            214,
            description,
            <>
              {box(142, 24, 126, "Room topic")}
              {arrow("M120 43C120 62 66 62 66 84")}
              {arrow("M164 43C164 62 218 62 218 84")}
              {box(66, 103, 110, "Server A")}
              {box(218, 103, 110, "Server B")}
              {arrow("M66 122V170")}
              {arrow("M218 122V170")}
              {label(96, 150, "push")}
              {label(248, 150, "push")}
              {box(66, 189, 110, "Phone A")}
              {box(218, 189, 110, "Phone B")}
            </>,
          )
        : chart(
            128,
            description,
            <>
              {box(66, 64, 120, "Room topic")}
              {arrow("M126 56C157 56 182 28 218 28")}
              {arrow("M126 72C157 72 182 100 218 100")}
              {box(268, 28, 100, "Server A")}
              {box(268, 100, 100, "Server B")}
              {arrow("M318 28H434")}
              {arrow("M318 100H434")}
              {label(376, 19, "push")}
              {label(376, 91, "push")}
              {box(484, 28, 100, "Phone A")}
              {box(484, 100, 100, "Phone B")}
            </>,
          );
    }
    case "real-time":
      return chain(
        "The message source routes an update to the server, which pushes it to the client.",
        "Source",
        "Server",
        "Client",
        "route",
        "push",
      );
    default:
      throw new Error(`Unknown system diagram: ${name}`);
  }
}

export default function SystemDiagram({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <figure className={styles.figure}>
      {drawing(name, false)}
      {drawing(name, true)}
      {children}
    </figure>
  );
}
