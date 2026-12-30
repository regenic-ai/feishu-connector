import { binding } from "./identity";
import { LarkCliClient } from "./feishu-cli-client";
import type { ConnectorInstallation } from "@regenic/connector-contract";
import { keychainCredentialsRef } from "@regenic/connector-contract";
import { probeLarkCli, type LarkCliProbe } from "./probe";

/** Verify the stored binding or probe the shared login for legacy installations. */
export async function observeFeishuAccount(
  installation: ConnectorInstallation,
  readProbe: () => Promise<LarkCliProbe> = () => probeLarkCli({ env: process.env }),
) {
  if (installation.status !== "enabled") return { authorization: "unknown" as const, quotas: [] };
  if (installation.config?.profile) {
    try {
      const { profile, ref } = binding(installation);
      await new LarkCliClient({ profile, expectedRef: ref, env: process.env }).verifiedIdentity();
      return { authorization: "authenticated" as const, quotas: [] };
    } catch {
      return { authorization: "unknown" as const, quotas: [] };
    }
  }
  if (installation.credentials_ref !== keychainCredentialsRef("lark-cli")) {
    return { authorization: "unknown" as const, quotas: [] };
  }
  try {
    const status = await readProbe();
    // A failed probe can mean a missing CLI or a transient failure.
    return { authorization: status.installed && status.authenticated ? "authenticated" as const : "unknown" as const, quotas: [] };
  } catch {
    return { authorization: "unknown" as const, quotas: [] };
  }
}
