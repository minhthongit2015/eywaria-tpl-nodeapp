import type { EywarianEcosystem } from '@eywaria/eywaria-core';

/**
 * A worked example of reaching the ecosystem — delete it, or grow it into what this app actually
 * does.
 *
 * It exists because the shape is easy to get wrong in ways nothing reports: naming an operation as a
 * string, reading a raw service, or holding a resolved entity for the life of a session. Each of
 * those compiles and each of those has shipped. Reading one correct example is faster than reading
 * the standard.
 *
 * Run it from the activation hook, or from a task handler, or from a route — it takes the ecosystem
 * as an argument rather than reading a holder, so it is also the shape a test can drive.
 */
export async function describeEcosystem(eywaria: EywarianEcosystem): Promise<string> {
  const [agents, brains, tools, peers] = await Promise.all([
    eywaria.getAgents(),
    eywaria.getBrains(),
    eywaria.getTools(),
    eywaria.getEywarians(),
  ]);
  /*
    Records, not entities. A listing is the one place the ecosystem hands back descriptors instead of
    live objects, because a proxy per row would cost a round trip per row to draw a line of text.
    `resolved` is what separates "registered" from "running".
  */
  const line = (kind: string, rows: readonly { entityId: string; resolved: boolean }[]): string =>
    `${kind}: ${rows.length} (${rows.filter((row) => row.resolved).length} running)`;

  return [
    line('agents', agents),
    line('brains', brains),
    line('tools', tools),
    line('eywarians', peers),
  ].join(' · ');
}

/**
 * Asks an agent one question and returns its answer.
 *
 * Two things in four lines are worth copying. The agent is **resolved when needed**, never captured:
 * an agent deactivated and activated again from the runtime console is a different instance, and a
 * handle taken at start-up points at the one that has gone. And what comes back is the **agent
 * itself** — `createSession` is its own method, not a string named through a generic call — so the
 * session it returns is a live object whose `send` and `on` are the real ones.
 */
export async function askOneAgent(
  eywaria: EywarianEcosystem,
  agentId: string,
  prompt: string,
): Promise<string> {
  /*
    Typed structurally, with `id`/`type`/`info`/`getId` included because every entity carries them
    and the lookup's constraint asks for them. A product that already depends on the agent runtime
    imports `EywariaAgent` from `@eywaria/agent-core` as a **type-only** import instead and gets the
    whole contract — that is the better form; this one keeps the template free of the dependency.
  */
  const agent = await eywaria.requireAgentById<{
    readonly id: string;
    readonly type: string;
    readonly info: { readonly name: string };
    getId(): string;
    createSession(input?: unknown): Promise<{
      send(input: { prompt: string }): Promise<unknown>;
      waitForIdle(): Promise<unknown>;
      history(): Promise<unknown>;
      close(): Promise<unknown>;
    }>;
  }>(agentId);

  /*
    The session is the return value. Every agent operation answers with what it produced and
    throws a `LiteAgentFailure` to refuse, so there is no envelope to unwrap — and a refusal
    leaves here carrying its own error code rather than a message copied into a new `Error`.
  */
  const session = await agent.createSession();
  try {
    await session.send({ prompt });
    await session.waitForIdle();
    return JSON.stringify(await session.history());
  } finally {
    // The session is a live object held by the owning process; closing it releases that handle.
    await session.close();
  }
}

/**
 * Calls a tool's published API.
 *
 * `getToolAPI` hands back whatever the tool published — and *that* is the reason this app's own api
 * is built with `materializeAPI`: a published api whose methods sit on a prototype arrives empty,
 * from either direction.
 */
export async function callOneTool<ToolAPI extends object>(
  eywaria: EywarianEcosystem,
  toolId: string,
  use: (api: ToolAPI) => Promise<unknown>,
): Promise<unknown> {
  return use(await eywaria.getToolAPI<ToolAPI>(toolId));
}

/**
 * Asks a peer Eywarian, by its published contract.
 *
 * `tryGetEywarianAPI` rather than the refusing form, because a peer that is not running is an
 * ordinary thing for a product to encounter — and a surface that renders without it is better than
 * one that throws.
 */
export async function askPeer<APIType extends object>(
  eywaria: EywarianEcosystem,
  eywarianId: string,
  use: (api: APIType) => Promise<unknown>,
): Promise<unknown | null> {
  const api = await eywaria.tryGetEywarianAPI<APIType>(eywarianId);
  return api === null ? null : use(api);
}
