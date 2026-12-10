import { SecureRandom } from "effect/crypto";
import { Atom } from "effect/reactivity";

/**
 * @hime5 fushi-desktop.runtime.runtime
 * @internal
 */
export const runtime = Atom.runtime(SecureRandom.layerWebCrypto);
