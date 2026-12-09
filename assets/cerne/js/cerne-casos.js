export const PADRAO = "0012345";

export async function carregaRegistro(id) {
  const resposta = await fetch(new URL("../casos/" + encodeURIComponent(id) + ".json", import.meta.url));
  if (!resposta.ok) throw new Error("CERNE: " + resposta.status);
  const dados = await resposta.json();
  if (dados.id !== id || dados.versao !== "CERNE 5.0.0" || !dados.ato.length || !dados.previa.length) {
    throw new Error("CERNE: registro indisponível");
  }
  return dados;
}

export async function previaLentes(id) {
  return id === PADRAO ? null : (await carregaRegistro(id)).previa;
}
