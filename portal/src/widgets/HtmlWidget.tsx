import { FC, memo } from "react";
import { marked } from "marked";

interface HtmlWidgetProps {
  content: string;
}

function withPageTitle(content: string): string {
  const trimmed = content.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return trimmed;
  }
  if (trimmed.startsWith("Как устроены ключи")) {
    return `# Поддержка\n\n${trimmed}`;
  }
  return trimmed;
}

export const HtmlWidget: FC<HtmlWidgetProps> = memo(({ content }) => {
  const contentHtml = marked.parse(withPageTitle(content ?? "")) as string;
  return (
    <div
      className="taHtmlWidget flex flex-col gap-3 [&_h1]:mb-1 [&_h1]:text-[clamp(1.8rem,4vw,2.4rem)] [&_h1]:font-extrabold [&_h1]:tracking-tight [&_p]:text-muted-foreground"
      dangerouslySetInnerHTML={{ __html: contentHtml }}
    />
  );
});

HtmlWidget.displayName = "HtmlWidget";
