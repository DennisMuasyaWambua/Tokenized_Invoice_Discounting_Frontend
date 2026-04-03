import type { NextRequest } from "next/server";

const UPSTREAM_API_URL =
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_BASE_API_URL ||
  "https://tokenizedinvoicediscounting-production.up.railway.app";

const buildUpstreamUrl = (request: NextRequest, path: string[]) => {
  const upstreamUrl = new URL(`/api/${path.join("/")}/`, UPSTREAM_API_URL);

  request.nextUrl.searchParams.forEach((value, key) => {
    upstreamUrl.searchParams.set(key, value);
  });

  return upstreamUrl;
};

const buildForwardHeaders = (request: NextRequest) => {
  const headers = new Headers();

  request.headers.forEach((value, key) => {
    if (["host", "connection", "content-length"].includes(key.toLowerCase())) {
      return;
    }

    headers.set(key, value);
  });

  return headers;
};

const forwardRequest = async (request: NextRequest, path: string[]) => {
  const response = await fetch(buildUpstreamUrl(request, path), {
    method: request.method,
    headers: buildForwardHeaders(request),
    body: request.method === "GET" || request.method === "HEAD" ? undefined : await request.text(),
    cache: "no-store",
  });

  const responseHeaders = new Headers();

  response.headers.forEach((value, key) => {
    if (["content-encoding", "transfer-encoding", "content-length"].includes(key.toLowerCase())) {
      return;
    }

    responseHeaders.set(key, value);
  });

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: responseHeaders,
  });
};

export const dynamic = "force-dynamic";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forwardRequest(request, path);
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forwardRequest(request, path);
}

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forwardRequest(request, path);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forwardRequest(request, path);
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forwardRequest(request, path);
}

export async function OPTIONS(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path } = await context.params;
  return forwardRequest(request, path);
}
