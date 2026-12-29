import { ComponentType, FC, memo, ReactNode } from "react";
import { CmsWidgetReference } from "@/app-router-page-engine/PageEngine.model";
import { PAGE_ENGINE_REGISTER } from "@/app-router-page-engine/PageEngineRegister";
import {
  hasWidgetComponent,
  isCmsWidgetReference
} from "@/app-router-page-engine/cmsWidgetReference.util";
import { AlertError } from "@/components/AlertError";
import SkipNotFoundErrorBoundary from "@/components/SkipNotFoundErrorBoundary";
import { CMS_TOKEN } from "@/constants/secrets";
import { ROUTES } from "@/constants/routes.const";

async function resolveCmsWidgetReference(
  ref: CmsWidgetReference
): Promise<CmsWidgetReference | null> {
  if (hasWidgetComponent(ref)) {
    return ref;
  }

  const documentId = ref.documentId;
  if (!documentId) {
    return null;
  }

  try {
    const response = await fetch(ROUTES.cmsWidgetInstance(documentId), {
      method: "GET",
      headers: { Authorization: `Bearer ${CMS_TOKEN}` }
    });
    if (!response.ok) {
      return null;
    }

    const payload = (await response.json()) as { data?: CmsWidgetReference };
    return hasWidgetComponent(payload.data) ? payload.data : null;
  } catch {
    return null;
  }
}

interface PageEngineRenderWidgetProps {
  cmsWidgetReference: CmsWidgetReference;
  urlParams?: Record<string, string>;

  customHelperComponent?: ReactNode;
}

export const PageEngineRenderWidget: FC<PageEngineRenderWidgetProps> = memo(async (props) => {
  const cmsWidgetReference = await resolveCmsWidgetReference(props.cmsWidgetReference);

  if (!hasWidgetComponent(cmsWidgetReference)) {
    return (
      <div className="taPageRendererWidget h-full">
        <AlertError
          message={`Failed to load widget with name "${props.cmsWidgetReference.name}"`}
        />
      </div>
    );
  }

  const widgetData: Record<string, unknown> = { ...cmsWidgetReference.widget[0] };
  const componentName =
    typeof widgetData.__component === "string" ? widgetData.__component : undefined;
  const Widget = componentName
    ? (PAGE_ENGINE_REGISTER.W.get(componentName) as ComponentType | undefined)
    : undefined;

  if (!Widget) {
    return (
      <div className="taPageRendererWidget h-full">
        <AlertError message={`Widget not found: ${componentName ?? "unknown"}`} />
      </div>
    );
  }

  for (const key in widgetData) {
    const nestedValue = widgetData[key];
    if (!isCmsWidgetReference(nestedValue)) {
      continue;
    }
    const nestedRef = await resolveCmsWidgetReference(nestedValue);
    widgetData[key] = nestedRef ? (
      <PageEngineRenderWidget cmsWidgetReference={nestedRef} urlParams={props.urlParams} />
    ) : null;
  }

  const widgetProps = {
    ...widgetData,
    ...props.urlParams,
    customHelperComponent: props.customHelperComponent
  };

  return (
    <div className="taPageRendererWidget h-full">
      <SkipNotFoundErrorBoundary
        fallback={
          <AlertError
            message={`Failed to load widget with name "${cmsWidgetReference.name}"`}
          />
        }
      >
        <Widget key={cmsWidgetReference.name} {...widgetProps} />
      </SkipNotFoundErrorBoundary>
    </div>
  );
});

PageEngineRenderWidget.displayName = "PageEngineRenderWidget";
