import { FC, memo } from "react";
import { marked } from "marked";

interface HtmlWidgetProps {
  content: string;
}

export const HtmlWidget: FC<HtmlWidgetProps> = memo(({ content }) => {
  const contentHtml = marked.parse(content ?? "") as string;
  return (
    <div
      className="taHtmlWidget flex flex-col gap-3 [&_h1]:text-[clamp(1.8rem,4vw,2.4rem)] [&_h1]:font-extrabold [&_h1]:tracking-tight [&_p]:text-muted-foreground [&_p]:max-w-[40rem]"
      dangerouslySetInnerHTML={{ __html: contentHtml }}
    />
  );
});

HtmlWidget.displayName = "HtmlWidget";
