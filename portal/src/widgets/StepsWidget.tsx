import { FC, memo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface StepsWidgetProps {
  title?: string;
  text?: string;
  emoji?: string;
}

export const StepsWidget: FC<StepsWidgetProps> = memo(
  ({ title = "Выбери издание", text = "Сравни цены и регион активации до оплаты.", emoji = "🪙" }) => {
    return (
      <Card className="taStepsWidget glass relative min-h-[180px] overflow-hidden">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription className="max-w-[16rem]">{text}</CardDescription>
        </CardHeader>
        <CardContent>
          <span className="absolute right-3 bottom-2 text-5xl" aria-hidden>
            {emoji}
          </span>
        </CardContent>
      </Card>
    );
  }
);

StepsWidget.displayName = "StepsWidget";
