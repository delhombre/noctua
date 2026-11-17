import handler from "vinext/server/fetch-handler";
import {
  type DurableObjectBinding,
  type ListenerStateStub,
  namespaceFromBinding,
} from "../src/music/infra/listener-state/durable-listener-stores";
import { declareWorkersRuntime, provideListenerState } from "../src/music/infra/listener-state/listener-stores";

declareWorkersRuntime();

export { ListenerStateObject } from "./listener-state-object";

interface WorkerEnv {
  LISTENER_STATE?: DurableObjectBinding<ListenerStateStub>;
}

interface Context {
  passThroughOnException: () => void;
  waitUntil: (pending: Promise<unknown>) => void;
}

export default {
  fetch: (request: Request, env: WorkerEnv, ctx: Context): Promise<Response> => {
    provideListenerState(env.LISTENER_STATE ? namespaceFromBinding(env.LISTENER_STATE) : undefined);
    return handler.fetch(request, env, ctx);
  },
};
