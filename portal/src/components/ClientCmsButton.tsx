"use client";

import { FC, memo } from "react";
import { Button } from "@/components/ui/button";

export const ClientCmsButton: FC = memo(() => {
  return (
    <div className="taClientCmsButton flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => (window.location.href = "http://" + window.location.hostname + ":3401")}
      >
        CMS
      </Button>
      <Button variant="outline" size="sm" onClick={() => (window.location.href = "/api/revalidate")}>
        Revalidate
      </Button>
    </div>
  );
});

ClientCmsButton.displayName = "ClientCmsButton";
