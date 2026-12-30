"use client";

import { FC, memo } from "react";
import { Button } from "@/components/ui/button";

export const ClientCmsButton: FC = memo(() => {
  const openCms = async () => {
    const fallback = "http://" + window.location.hostname + ":3401";
    try {
      const res = await fetch("/api/proxy/cms/api/meta");
      if (!res.ok) {
        window.location.href = fallback;
        return;
      }
      const meta = (await res.json()) as { adminUrl?: string };
      window.location.href = meta.adminUrl || fallback;
    } catch {
      window.location.href = fallback;
    }
  };

  return (
    <div className="taClientCmsButton flex items-center gap-2">
      <Button variant="outline" size="sm" onClick={openCms}>
        CMS
      </Button>
      <Button variant="outline" size="sm" onClick={() => (window.location.href = "/api/revalidate")}>
        Revalidate
      </Button>
    </div>
  );
});

ClientCmsButton.displayName = "ClientCmsButton";
