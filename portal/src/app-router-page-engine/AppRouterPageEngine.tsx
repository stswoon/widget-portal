import { FC, memo, ReactNode } from "react";
import { CMS_TOKEN } from "@/constants/secrets";
import { ROUTES } from "@/constants/routes.const";
import { CmsPageResponse } from "@/app-router-page-engine/PageEngine.model";
import { matchPage } from "@/app-router-page-engine/pageRender.util";
import { PageEngineRenderWidget } from "@/app-router-page-engine/PageEngineRenderWidget";
import { notFound } from "next/navigation";
import { colSpanClass } from "@/lib/col-span";
import { cn } from "@/lib/utils";
import { PageTransition } from "@/components/PageTransition";

interface PageEngineProps {
  path: string;
  searchParams?: Record<string, string>;
  customHelperComponent?: ReactNode;
}

export const AppRouterPageEngine: FC<PageEngineProps> = memo(async (props) => {
  console.log(`AppRouterPageEngine::path=${props.path}`);

  const cmsToken = CMS_TOKEN;
  console.log(`AppRouterPageEngine::cmsToken=${cmsToken}`);

  const cmsPageResponse: CmsPageResponse = await fetch(ROUTES.cmsPages, {
    method: "GET",
    headers: { Authorization: `Bearer ${cmsToken}` }
  }).then((res) => res.json());

  //here should be CmsAdapter pattern to converter Strapi CMS model or other CMS model
  //into standard PageEngine model but it is skipped because it is only PoC.

  const [matchedPage, urlParams] = matchPage(props.path, cmsPageResponse.data);
  if (!matchedPage) {
    notFound();
  }

  console.log(`AppRouterPageEngine::found page=${matchedPage.urlPattern}, urlParams=`, urlParams);

  const widgetParams = { ...props.searchParams, ...urlParams };

  return (
    <div className="taAppRouterPageEngine flex min-h-screen flex-col">
      {!!matchedPage.headerWidget && (
        <PageEngineRenderWidget
          cmsWidgetReference={matchedPage.headerWidget}
          urlParams={widgetParams}
        />
      )}

      <div className="page-container flex-1 pb-16">
        <PageTransition>
          <div className="grid grid-cols-12 gap-4">
            {matchedPage.contentZone.map((cmsWidgetReference) => {
              return (
                <div
                  key={cmsWidgetReference.name}
                  className={cn("min-w-0 h-full", colSpanClass(cmsWidgetReference.colSpan))}
                >
                  <PageEngineRenderWidget
                    cmsWidgetReference={cmsWidgetReference}
                    urlParams={widgetParams}
                    customHelperComponent={props.customHelperComponent}
                  />
                </div>
              );
            })}
          </div>
        </PageTransition>
      </div>

      {!!matchedPage.footerWidget && (
        <PageEngineRenderWidget
          cmsWidgetReference={matchedPage.footerWidget}
          urlParams={widgetParams}
        />
      )}
    </div>
  );
});

AppRouterPageEngine.displayName = "AppRouterPageEngine";
