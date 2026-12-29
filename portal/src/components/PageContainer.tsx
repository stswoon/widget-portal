import { FC, memo, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export const PageContainer: FC<PageContainerProps> = memo(({ children, className }) => {
  return <div className={cn("page-container", className)}>{children}</div>;
});

PageContainer.displayName = "PageContainer";
