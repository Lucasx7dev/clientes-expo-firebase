import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Appbar, Text, Button } from 'react-native-paper';

const LINHAS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function calcularVencedor(tab) {
  for (const [a, b, c] of LINHAS) {
    if (tab[a] && tab[a] === tab[b] && tab[a] === tab[c]) {
      return { jogador: tab[a], linha: [a, b, c] };
    }
  }
  return null;
}

export default function JogoDaVelhaScreen({ onVoltar }) {
  const [tab, setTab] = useState(Array(9).fill(null));
  const [vezDoX, setVezDoX] = useState(true);
  const [placar, setPlacar] = useState({ X: 0, O: 0, empates: 0 });

  const resultado = calcularVencedor(tab);
  const empate = !resultado && tab.every(Boolean);

  const jogar = (i) => {
    if (tab[i] || resultado) return;
    const novo = [...tab];
    novo[i] = vezDoX ? 'X' : 'O';
    setTab(novo);
    setVezDoX(!vezDoX);

    const r = calcularVencedor(novo);
    if (r) {
      setPlacar((p) => ({ ...p, [r.jogador]: p[r.jogador] + 1 }));
    } else if (novo.every(Boolean)) {
      setPlacar((p) => ({ ...p, empates: p.empates + 1 }));
    }
  };

  const novaPartida = () => {
    setTab(Array(9).fill(null));
    setVezDoX(true);
  };

  const status = resultado
    ? `🎉 Jogador ${resultado.jogador} venceu!`
    : empate
    ? 'Empate!'
    : `Vez do jogador ${vezDoX ? 'X' : 'O'}`;

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={onVoltar} />
        <Appbar.Content title="Jogo da Velha" />
      </Appbar.Header>

      <View style={styles.corpo}>
        <Text style={styles.status}>{status}</Text>

        <View style={styles.tabuleiro}>
          {tab.map((valor, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.celula,
                resultado?.linha.includes(i) && styles.celulaVencedora,
              ]}
              onPress={() => jogar(i)}
              activeOpacity={0.7}
            >
              <Text
                style={[styles.simbolo, { color: valor === 'X' ? '#1976d2' : '#d32f2f' }]}
              >
                {valor}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.placar}>
          X: {placar.X}   |   O: {placar.O}   |   Empates: {placar.empates}
        </Text>

        <Button mode="contained" onPress={novaPartida} style={{ marginTop: 16 }}>
          Nova partida
        </Button>
        <Button onPress={() => setPlacar({ X: 0, O: 0, empates: 0 })}>Zerar placar</Button>
      </View>
    </View>
  );
}

const TAM = 96;
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  corpo: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  status: { fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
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
  placar: { marginTop: 20, fontSize: 16 },
});
