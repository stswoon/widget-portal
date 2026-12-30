import { NextRequest } from "next/server";

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

export async function POST(req: NextRequest, context: RouteContext) {
  return REQUEST("POST", req, context);
}

export async function GET(req: NextRequest, context: RouteContext) {
  return REQUEST("GET", req, context);
}

async function REQUEST(method: "POST" | "GET", req: NextRequest, context: RouteContext) {
  const path = (await context.params).path.join("/");
  const searchParams = customSearchParamsToString(req.nextUrl.searchParams);
  console.log(
    `ProxyHandler::from=${path}${searchParams ? "?" + searchParams : ""}, method=${method}`
  );

  let target: string | undefined;
  if (path.startsWith("cms/")) {
    target = `http://localhost:3403`;
    target = `${target}/${path.replace("cms/", "")}`;
  } else if (path.startsWith("data/")) {
    target = `http://localhost:3402`;
    target = `${target}/${path.replace("data/", "")}`;
  }

  if (!target) {
    throw new Error("Cannot proxy - no target found");
  }

  if (searchParams) {
    target = `${target}?${searchParams}`;
  }

  console.log(`ProxyHandler::to=${target}`);

  const headers = new Headers();
  const authorization = req.headers.get("authorization");
  const contentType = req.headers.get("content-type");
  if (authorization) {
    headers.set("authorization", authorization);
  }
  if (contentType) {
    headers.set("content-type", contentType);
  }

  const fetchOptions: RequestInit = {
    method: method,
    headers
  };
  if (method === "POST") {
    const body = await req.json();
    fetchOptions.body = JSON.stringify(body);
    headers.set("content-type", "application/json");
  }

  const externalRes = await fetch(target, fetchOptions);
  const responseHeaders = new Headers();
  const pass = ["content-type", "cache-control"];
  for (const name of pass) {
    const value = externalRes.headers.get(name);
    if (value) {
      responseHeaders.set(name, value);
    }
  }

  const body = await externalRes.arrayBuffer();
  return new Response(body, {
    headers: responseHeaders,
    status: externalRes.status,
    statusText: externalRes.statusText
  });
}

/**
 * generate ?q&foo=bar instead of ?q=&foo=bar
 */
function customSearchParamsToString(params: URLSearchParams): string {
  const entries = Array.from(params.entries());
  return entries
    .map(([key, value]) => (value === "" ? key : `${key}=${encodeURIComponent(value)}`))
    .join("&");
}
