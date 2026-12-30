import { FC, memo } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CircleAlertIcon } from "lucide-react";

interface AlertErrorProps {
  message: string;
}

export const AlertError: FC<AlertErrorProps> = memo(({ message }) => {
  return (
    <Alert className="taError" variant="destructive">
      <CircleAlertIcon />
      <AlertTitle>Ошибка</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
});

AlertError.displayName = "AlertError";
