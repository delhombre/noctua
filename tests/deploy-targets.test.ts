import { describe, expect, it } from "vitest";
import { DEPLOY_TARGETS, selectDeployTarget } from "../deploy-targets";

describe("selectDeployTarget", () => {
  it("defaults to staging, served on workers.dev only", () => {
    expect(selectDeployTarget({})).toEqual({
      name: "noctua-staging",
      routes: [],
      searchIndexing: false,
      siteUrl: "https://noctua-staging.dogbasebruno.workers.dev",
    });
  });

  it("selects production on its own Worker, routed from noctua.brunodogbase.tech", () => {
    expect(selectDeployTarget({ NOCTUA_TARGET: "production" })).toEqual(DEPLOY_TARGETS.production);
    expect(DEPLOY_TARGETS.production).toEqual({
      name: "noctua-prod",
      routes: ["noctua.brunodogbase.tech/*"],
      searchIndexing: true,
      siteUrl: "https://noctua.brunodogbase.tech",
    });
  });

  it("rejects an unknown target name", () => {
    expect(() => selectDeployTarget({ NOCTUA_TARGET: "prod" })).toThrow(
      'Unknown NOCTUA_TARGET="prod": expected one of production, staging.'
    );
  });
});
