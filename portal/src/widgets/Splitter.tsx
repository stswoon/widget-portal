import { FC, memo } from "react";

const DEFAULT_SPLIT = "32px";

export interface SplitterProps {
  value?: string;
}

export const Splitter: FC<SplitterProps> = memo(({ value }) => {
  const height = (value ?? DEFAULT_SPLIT).replace("px", "");
  return <div className="taSplitter" style={{ height: `${height}px` }} />;
});

Splitter.displayName = "Splitter";
