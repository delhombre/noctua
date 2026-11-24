import { describe, expect, it } from "vitest";
import { DEPLOY_TARGETS, selectDeployTarget } from "../../worker/deploy-targets";

/**
 * cloudflare.config.ts builds the Worker for the target NOCTUA_TARGET names:
 * the Worker name (which its Durable Object binding points at) and the public
 * site URL differ between staging and production.
 */

describe("selectDeployTarget", () => {
  it("defaults to staging", () => {
    expect(selectDeployTarget({})).toEqual({
      name: "noctua-staging",
      routes: [],
      siteUrl: "https://noctua-staging.dogbasebruno.workers.dev",
      vars: {},
    });
  });

  it("selects production on its own Worker and domain", () => {
    expect(selectDeployTarget({ NOCTUA_TARGET: "production" })).toEqual(DEPLOY_TARGETS.production);
    expect(DEPLOY_TARGETS.production).toMatchObject({
      name: "noctua-prod",
      siteUrl: "https://noctua.brunodogbase.tech",
    });
  });

  it("binds the same playlist settings as the k8s deployment in production", () => {
    expect(DEPLOY_TARGETS.production.vars).toEqual({
      NOCTUA_LIMIT: "10",
      NOCTUA_SHUFFLE: "true",
      NOCTUA_TAGS: "relaxation,ambient,lofi",
    });
  });

  it("routes noctua.brunodogbase.tech to production through a zone route", () => {
    expect(DEPLOY_TARGETS.production.routes).toEqual(["noctua.brunodogbase.tech/*"]);
  });

  it("rejects an unknown target name", () => {
    expect(() => selectDeployTarget({ NOCTUA_TARGET: "prod" })).toThrow(
      'Unknown NOCTUA_TARGET="prod": expected one of production, staging.'
    );
  });
});
