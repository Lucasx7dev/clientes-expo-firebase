import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { Appbar, Text, Button, Card, ActivityIndicator } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  criarPartida,
  obterPartida,
  listarPartidasAbertas,
  atualizarPartida,
  excluirPartida,
} from '../firebase';

const LINHAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularVencedor(tab) {
  for (const [a, b, c] of LINHAS) {
    if (tab[a] !== '-' && tab[a] === tab[b] && tab[a] === tab[c]) {
      return { jogador: tab[a], linha: [a, b, c] };
    }
  }
  return null;
}

// Identifica este aparelho (permite testar com a mesma conta em dois celulares)
async function obterIdAparelho() {
  try {
    let id = await AsyncStorage.getItem('device_id');
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      await AsyncStorage.setItem('device_id', id);
    }
    return id;
  } catch (e) {
    return Math.random().toString(36).slice(2);
  }
}

export default function JogoMultiplayerScreen({ usuario, onVoltar }) {
  const [meuId, setMeuId] = useState(null);
  const [partida, setPartida] = useState(null);
  const [abertas, setAbertas] = useState([]);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const gravando = useRef(false); // evita que o polling sobrescreva uma jogada em andamento

  useEffect(() => {
    obterIdAparelho().then(setMeuId);
  }, []);

  // ---------- Polling do lobby ----------
  const atualizarLobby = useCallback(async () => {
    try {
      setAbertas(await listarPartidasAbertas());
      setErro('');
    } catch (e) {
      setErro(e.message);
    }
  }, []);

  useEffect(() => {
    if (partida) return;
    atualizarLobby();
    const t = setInterval(atualizarLobby, 3000);
    return () => clearInterval(t);
  }, [partida, atualizarLobby]);

  // ---------- Polling da partida em andamento ----------
  const partidaId = partida?.id;
  useEffect(() => {
    if (!partidaId) return;
    const t = setInterval(async () => {
      if (gravando.current) return;
      try {
        const atual = await obterPartida(partidaId);
        if (!gravando.current) setPartida(atual);
      } catch (e) {
        if (String(e.message).includes('NOT_FOUND')) {
          setPartida(null);
          setErro('A sala foi encerrada.');
        }
      }
    }, 1500);
    return () => clearInterval(t);
  }, [partidaId]);

  // ---------- Ações ----------
  const criarSala = async () => {
    setCarregando(true);
    try {
      const p = await criarPartida({
        x_nome: usuario, x_id: meuId,
        o_nome: '', o_id: '',
        tabuleiro: '---------',
        vez: 'X',
        status: 'aguardando',
        vencedor: '',
        placar_x: 0, placar_o: 0, empates: 0,
        rodada: 1,
        criadaEm: Date.now(),
      });
      setPartida(p);
      setErro('');
    } catch (e) {
      setErro(e.message);
    }
    setCarregando(false);
  };

  const entrarNaSala = async (sala) => {
    setCarregando(true);
    try {
      // updateTime garante que só um jogador consegue entrar na sala
      const p = await atualizarPartida(
        sala.id,
        { o_nome: usuario, o_id: meuId, status: 'jogando' },
        sala.updateTime
      );
      setPartida(p);
      setErro('');
    } catch (e) {
      setErro('Essa sala não está mais disponível.');
      atualizarLobby();
    }
    setCarregando(false);
  };

  const sairDaSala = async () => {
    const p = partida;
    setPartida(null);
    if (p && meuId) {
      try {
        if (p.status === 'aguardando' && p.x_id === meuId) await excluirPartida(p.id);
        else if (p.status !== 'encerrada') await atualizarPartida(p.id, { status: 'encerrada' });
      } catch (e) {}
    }
  };

  const voltar = async () => {
    await sairDaSala();
    onVoltar();
  };

  const meuSimbolo = partida ? (partida.x_id === meuId ? 'X' : 'O') : null;

  const jogar = async (i) => {
    if (!partida || partida.status !== 'jogando') return;
    if (partida.vez !== meuSimbolo || partida.tabuleiro[i] !== '-') return;

    const tab = partida.tabuleiro.split('');
    tab[i] = meuSimbolo;
    const r = calcularVencedor(tab);
    const cheio = !tab.includes('-');

    const dados = { tabuleiro: tab.join(''), vez: meuSimbolo === 'X' ? 'O' : 'X' };
    if (r) {
      dados.status = 'finalizada';
      dados.vencedor = r.jogador;
      if (r.jogador === 'X') dados.placar_x = partida.placar_x + 1;
      else dados.placar_o = partida.placar_o + 1;
    } else if (cheio) {
      dados.status = 'finalizada';
      dados.vencedor = 'empate';
      dados.empates = partida.empates + 1;
    }

    gravando.current = true;
    setPartida({ ...partida, ...dados }); // atualiza na hora, sem esperar a rede
    try {
      setPartida(await atualizarPartida(partida.id, dados));
    } catch (e) {
      setErro(e.message);
    }
    gravando.current = false;
  };

  const proximaPartida = async () => {
    if (!partida || partida.status !== 'finalizada') return;
    const rodada = partida.rodada + 1;
    gravando.current = true;
    try {
      // quem começa alterna a cada rodada; updateTime evita resetar duas vezes
      setPartida(
        await atualizarPartida(
          partida.id,
          { tabuleiro: '---------', vez: rodada % 2 === 1 ? 'X' : 'O', status: 'jogando', vencedor: '', rodada },
          partida.updateTime
        )
      );
    } catch (e) {
      // o adversário já iniciou a próxima rodada: só sincroniza
      try { setPartida(await obterPartida(partida.id)); } catch (e2) {}
    }
    gravando.current = false;
  };

  // ---------- Telas ----------
  if (!partida) {
    return (
      <View style={styles.container}>
        <Appbar.Header>
          <Appbar.BackAction onPress={voltar} />
          <Appbar.Content title="Jogo da Velha Online" />
        </Appbar.Header>

        <View style={styles.lobby}>
          <Button mode="contained" icon="plus" onPress={criarSala} disabled={carregando || !meuId}>
            Criar sala
          </Button>

          {!!erro && <Text style={styles.erro}>{erro}</Text>}

          <Text style={styles.subtitulo}>Salas aguardando adversário</Text>
          <FlatList
            data={abertas}
            keyExtractor={(s) => s.id}
            ListEmptyComponent={<Text style={styles.vazio}>Nenhuma sala aberta. Crie uma!</Text>}
            renderItem={({ item }) => (
              <Card style={styles.sala}>
                <Card.Content style={styles.salaLinha}>
                  <Text style={{ flex: 1 }}>{item.x_nome}</Text>
                  <Button
                    mode="contained-tonal"
                    onPress={() => entrarNaSala(item)}
                    disabled={carregando || item.x_id === meuId}
                  >
                    {item.x_id === meuId ? 'Sua sala' : 'Entrar'}
                  </Button>
                </Card.Content>
              </Card>
            )}
          />
        </View>
      </View>
    );
  }

  const euSouX = meuSimbolo === 'X';
  const nomeAdversario = euSouX ? partida.o_nome : partida.x_nome;
  const resultado = calcularVencedor(partida.tabuleiro.split(''));
  const meusPontos = euSouX ? partida.placar_x : partida.placar_o;
  const pontosAdv = euSouX ? partida.placar_o : partida.placar_x;

  let status;
  if (partida.status === 'aguardando') status = 'Aguardando adversário...';
  else if (partida.status === 'encerrada') status = 'O adversário saiu da sala.';
  else if (partida.status === 'finalizada') {
    status =
      partida.vencedor === 'empate' ? 'Empate!'
      : partida.vencedor === meuSimbolo ? '🎉 Você venceu!'
      : 'Você perdeu 😕';
  } else {
    status = partida.vez === meuSimbolo ? 'Sua vez!' : `Vez de ${nomeAdversario}...`;
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={voltar} />
        <Appbar.Content title={`Online - Rodada ${partida.rodada}`} />
      </Appbar.Header>

      <View style={styles.corpo}>
        <Text style={styles.info}>
          Você é o <Text style={{ fontWeight: 'bold' }}>{meuSimbolo}</Text>
          {nomeAdversario ? `  •  contra ${nomeAdversario}` : ''}
        </Text>
        <Text style={styles.status}>{status}</Text>
        {partida.status === 'aguardando' && <ActivityIndicator style={{ marginBottom: 16 }} />}

        <View style={styles.tabuleiro}>
          {partida.tabuleiro.split('').map((c, i) => (
            <TouchableOpacity
              key={i}
              style={[styles.celula, resultado?.linha.includes(i) && styles.celulaVencedora]}
              onPress={() => jogar(i)}
              activeOpacity={0.7}
            >
              <Text style={[styles.simbolo, { color: c === 'X' ? '#1976d2' : '#d32f2f' }]}>
                {c === '-' ? '' : c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.placar}>
          Você: {meusPontos}   |   {nomeAdversario || 'Adversário'}: {pontosAdv}   |   Empates: {partida.empates}
        </Text>

        {partida.status === 'finalizada' && (
          <Button mode="contained" onPress={proximaPartida} style={{ marginTop: 16 }}>
            Próxima partida
          </Button>
        )}
        {partida.status === 'encerrada' && (
          <Button mode="contained" onPress={() => setPartida(null)} style={{ marginTop: 16 }}>
            Voltar ao lobby
          </Button>
        )}
        {!!erro && <Text style={styles.erro}>{erro}</Text>}
      </View>
    </View>
  );
}

const TAM = 96;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  lobby: { flex: 1, padding: 16 },
  subtitulo: { fontSize: 16, fontWeight: 'bold', marginTop: 24, marginBottom: 8 },
  vazio: { color: '#777', marginTop: 8 },
  sala: { marginBottom: 8 },
  salaLinha: { flexDirection: 'row', alignItems: 'center' },
  erro: { color: '#d32f2f', marginTop: 12, textAlign: 'center' },
  corpo: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  info: { marginBottom: 8 },
  status: { fontSize: 22, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  tabuleiro: { width: TAM * 3, flexDirection: 'row', flexWrap: 'wrap' },
  celula: {
    width: TAM,
    height: TAM,
    borderWidth: 1,
    borderColor: '#999',
    alignItems: 'center',
    justifyContent: 'center',
  },
  celulaVencedora: { backgroundColor: '#c8e6c9' },
  simbolo: { fontSize: 48, fontWeight: 'bold', lineHeight: 56 },
  placar: { marginTop: 20, fontSize: 15, textAlign: 'center' },
});
