import type { ConnectorInstallation } from "@regenic/connector-contract";
import { keychainCredentialsRef } from "@regenic/connector-contract";
import { probeLarkCli, type LarkCliProbe } from "./probe";

/** This connector's installations use the shared lark-cli user identity. */
export async function observeFeishuAccount(
  installation: ConnectorInstallation,
  readProbe: () => Promise<LarkCliProbe> = () => probeLarkCli({ env: process.env }),
) {
  if (installation.status !== "enabled" || installation.credentials_ref !== keychainCredentialsRef("lark-cli")) {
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
