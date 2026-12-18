import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format-date";
import { loadExperiments } from "@/lib/thinking-space-content";
import Article from "../../article";
import markdownStyles from "../../markdown-content.module.css";
import MarkdownContent from "../../markdown-content";
import { pageMetadata } from "../../metadata";
import styles from "../../thinking-space.module.css";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = async () =>
  (await loadExperiments()).map(({ id }) => ({ id }));

async function loadExperiment(id: string) {
  const experiment = (await loadExperiments()).find((entry) => entry.id === id);
  if (!experiment) notFound();
  return experiment;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, title, subtitle } = await loadExperiment((await params).id);
  return pageMetadata(
    `/thinking-space/experimenting-with-ai/${id}`,
    title,
    subtitle,
  );
}

export default async function ExperimentPage({ params }: Props) {
  const experiment = await loadExperiment((await params).id);
  const launch = {
    href: experiment.outcome,
    target: "_blank",
    rel: "noopener noreferrer",
  };
  const header = (
    <header className={markdownStyles.prose}>
      <h1>{experiment.title}</h1>
      {experiment.subtitle && <p>{experiment.subtitle}</p>}
    </header>
  );
  const preview = (
    <Image
      src={experiment.preview}
      alt={experiment.previewAlt}
      width={1440}
      height={960}
      unoptimized
      className="mb-[12px] h-auto w-full rounded-[5px]"
    />
  );
  const label = (
    <>
      <span className="underline decoration-[#ddd] underline-offset-4 group-hover:decoration-current">
        {experiment.linkLabel}
      </span>{" "}
      <span aria-hidden="true">↗</span>
    </>
  );

  if (experiment.previewOnly) {
    return (
      <div className={styles.readingColumn}>
        {header}
        <a {...launch} className="block">
          {preview}
        </a>
        <a {...launch} className="group text-[13px]">
          {label}
        </a>
      </div>
    );
  }

  return (
    <div className={styles.readingColumn}>
      <div className="flex items-baseline justify-between gap-[12px] pb-[24px] text-[13px] text-(--fg-2)">
        <Link
          href="/thinking-space/experimenting-with-ai"
          className="hover:text-(--fg)"
        >
          ← All experiments
        </Link>
        <time dateTime={experiment.date}>{formatDate(experiment.date)}</time>
      </div>
      <Article className={styles.experiment}>
        {header}
        <a {...launch} className="group mb-[36px] block text-[13px]">
          {preview}
          {label}
        </a>
        <MarkdownContent markdown={experiment.markdown} />
      </Article>
    </div>
  );
}
