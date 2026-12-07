// Acesso ao Firestore pela API REST (não precisa do pacote "firebase")
const PROJECT_ID = 'newfirebase-12af1';
const API_KEY = 'AIzaSyDKh7UV3vAwxcZ289yW6L5797W0SYN0gvw';

const BASE = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/clientes`;

async function chamar(url, opcoes) {
  const resp = await fetch(url, opcoes);
  const texto = await resp.text();
  let dados = null;
  try {
    dados = texto ? JSON.parse(texto) : null;
  } catch (e) {
    dados = null;
  }
  if (!resp.ok) {
    const msg = dados?.error?.message || `Erro ${resp.status}`;
    const status = dados?.error?.status || resp.status;
    throw new Error(`${status}: ${msg}`);
  }
  return dados;
}

function paraCampos(c) {
  return {
    nome: { stringValue: c.nome || '' },
    telefone: { stringValue: c.telefone || '' },
    email: { stringValue: c.email || '' },
  };
}

function deDocumento(d) {
  const f = d.fields || {};
  return {
    id: d.name.split('/').pop(),
    nome: f.nome?.stringValue || '',
    telefone: f.telefone?.stringValue || '',
    email: f.email?.stringValue || '',
  };
}

export async function listarClientes() {
  const lista = [];
  let token = '';
  do {
    const url = `${BASE}?pageSize=300&key=${API_KEY}${token ? `&pageToken=${token}` : ''}`;
    const dados = await chamar(url);
    (dados?.documents || []).forEach((d) => lista.push(deDocumento(d)));
    token = dados?.nextPageToken || '';
  } while (token);
  return lista.sort((a, b) => a.nome.localeCompare(b.nome));
}

export async function criarCliente(c) {
  await chamar(`${BASE}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: paraCampos(c) }),
  });
}

export async function atualizarCliente(id, c) {
  const mascara = ['nome', 'telefone', 'email']
    .map((k) => `updateMask.fieldPaths=${k}`)
    .join('&');
  await chamar(`${BASE}/${id}?${mascara}&key=${API_KEY}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: paraCampos(c) }),
  });
}

export async function excluirCliente(id) {
  await chamar(`${BASE}/${id}?key=${API_KEY}`, { method: 'DELETE' });
}

// ===================== PARTIDAS (multiplayer) =====================
const BASE_PARTIDAS = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/partidas`;

function paraValor(v) {
  return typeof v === 'number'
    ? { integerValue: String(v) }
    : { stringValue: String(v ?? '') };
}

function paraCamposGenericos(obj) {
  const campos = {};
  Object.keys(obj).forEach((k) => { campos[k] = paraValor(obj[k]); });
  return campos;
}

function dePartida(d) {
  const f = d.fields || {};
  const p = { id: d.name.split('/').pop(), updateTime: d.updateTime };
  Object.keys(f).forEach((k) => {
    p[k] = f[k].integerValue !== undefined ? Number(f[k].integerValue) : (f[k].stringValue ?? '');
  });
  return p;
}

export async function criarPartida(dados) {
  const d = await chamar(`${BASE_PARTIDAS}?key=${API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: paraCamposGenericos(dados) }),
  });
  return dePartida(d);
}

export async function obterPartida(id) {
  const d = await chamar(`${BASE_PARTIDAS}/${id}?key=${API_KEY}`);
  return dePartida(d);
}

export async function listarPartidasAbertas() {
  const dados = await chamar(`${BASE_PARTIDAS}?pageSize=100&key=${API_KEY}`);
  const limite = Date.now() - 15 * 60 * 1000; // ignora salas abandonadas há > 15 min
  return (dados?.documents || [])
    .map(dePartida)
    .filter((p) => p.status === 'aguardando' && p.criadaEm > limite)
    .sort((a, b) => b.criadaEm - a.criadaEm);
}

// updateTime (opcional): só grava se ninguém alterou o documento desde então
export async function atualizarPartida(id, dados, updateTime) {
  const mascara = Object.keys(dados).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  const cond = updateTime ? `&currentDocument.updateTime=${encodeURIComponent(updateTime)}` : '';
  const d = await chamar(`${BASE_PARTIDAS}/${id}?${mascara}${cond}&key=${API_KEY}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: paraCamposGenericos(dados) }),
  });
  return dePartida(d);
}

export async function excluirPartida(id) {
  await chamar(`${BASE_PARTIDAS}/${id}?key=${API_KEY}`, { method: 'DELETE' });
}
