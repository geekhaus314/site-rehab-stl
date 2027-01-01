import { defineMiddleware } from "astro:middleware";
import { canonicalRedirectUrl } from "./lib/hosts";

export const onRequest = defineMiddleware(async (context, next) => {
  const target = canonicalRedirectUrl(context.url);
  if (target) {
    return Response.redirect(target, 301);
  }
  return next();
});
