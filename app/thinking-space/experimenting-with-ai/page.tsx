import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { formatDate } from "@/lib/format-date";
import { loadExperiments } from "@/lib/thinking-space-content";
import markdownStyles from "../markdown-content.module.css";
import { pageMetadata } from "../metadata";
import styles from "../thinking-space.module.css";

export const metadata: Metadata = pageMetadata(
  "/thinking-space/experimenting-with-ai",
  "Experimenting with AI",
  "My experiments with AI, the prompts I used, and what came out of them.",
);

export default async function ExperimentsPage() {
  const experiments = await loadExperiments();
  return (
    <section className={styles.readingColumn} aria-labelledby="experiments">
      <div className={markdownStyles.prose}>
        <h1 id="experiments">Experimenting with AI</h1>
      </div>
      <ol>
        {experiments.map(({ id, title, subtitle, date, thumbnail }) => (
          <li key={id} className="border-t border-[#eee]">
            <Link
              href={`/thinking-space/experimenting-with-ai/${id}`}
              className="group flex items-center gap-[24px] py-[24px] max-[600px]:flex-col max-[600px]:items-start max-[600px]:gap-[16px]"
            >
              <Image
                src={thumbnail}
                alt=""
                width={432}
                height={288}
                unoptimized
                className="h-auto w-[32%] shrink-0 rounded-[5px] max-[600px]:w-full"
              />
              <div>
                <time
                  className="block text-[12px] text-(--fg-2)"
                  dateTime={date}
                >
                  {formatDate(date)}
                </time>
                <h2 className="mt-[5px] mb-[7px] text-[17px] leading-[1.4] font-medium decoration-[#ddd] underline-offset-4 group-hover:underline">
                  {title}
                </h2>
                {subtitle && (
                  <p className="text-[14px] leading-[1.55] text-(--fg-2)">
                    {subtitle}
                  </p>
                )}
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
