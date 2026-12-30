import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { LINKS } from "@/constants/routes.const";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <Empty>
        <EmptyHeader>
          <EmptyTitle>404 — страница не найдена</EmptyTitle>
          <EmptyDescription>
            Возможно, адрес введён неверно или страница была перемещена.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button render={<Link href={LINKS.portal} />} nativeButton={false}>
            На главную
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  );
}
