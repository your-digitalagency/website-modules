import { defineMiddleware } from "astro:middleware";

export const onRequest = defineMiddleware((context, next) => {
  if (context.url.pathname === "/admin/") {
    return Response.redirect(new URL("/admin/index.html", context.url), 302);
  }

  return next();
});
