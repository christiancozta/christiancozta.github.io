/* Messages carry presentation state only. URLs select each document's entry point. */
const channel = "arco-demo/v1";
const viewport = (value) => typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 32768;
const empty = (value) => value === null;
const oneOf = (...values) => (value) => values.includes(value);

const toDemo = {
  layout: (value) => Array.isArray(value) && value.length === 3 && value.every(viewport),
  open: empty, stop: empty, focus: empty,
  format: oneOf("quadro", "folha"),
  view: oneOf("partitura", "montador")
};
const toHost = {
  ready: empty, close: empty, error: empty,
  face: oneOf("humano", "ia"),
  view: toDemo.view
};

function connect(peer, token, incoming, outgoing, receive) {
  const origin = location.origin;
  const listen = (event) => {
    if (event.origin !== origin || !peer() || event.source !== peer()) return;
    const data = event.data;
    if (!data || typeof data !== "object" || Object.keys(data).length !== 4 ||
        data.channel !== channel || data.token !== token || typeof data.type !== "string" ||
        !Object.hasOwn(incoming, data.type) ||
        !incoming[data.type](data.value)) return;
    receive(data.type, data.value);
  };
  addEventListener("message", listen);
  return {
    send(type, value = null) {
      if (Object.hasOwn(outgoing, type) && outgoing[type](value)) {
        peer()?.postMessage({ channel, token, type, value }, origin);
      }
    },
    dispose() { removeEventListener("message", listen); }
  };
}

export function embed(frame, src, receive) {
  const url = new URL(src, location.href);
  if (url.origin !== location.origin) throw new Error("Expected a same-origin demo");
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  url.searchParams.set("arco-frame", token);
  const link = connect(() => frame.contentWindow, token, toHost, toDemo, receive);
  frame.src = url.href;
  return link;
}

export function acceptHost(receive) {
  const token = new URLSearchParams(location.search).get("arco-frame");
  if (parent === window || !/^[a-f0-9]{32}$/.test(token || "")) return null;
  return connect(() => parent, token, toDemo, toHost, receive);
}
