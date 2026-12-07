import React, { useState, useEffect } from 'react';
import { View, BackHandler, StyleSheet } from 'react-native';
import { PaperProvider, ActivityIndicator } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import ClientesScreen from './screens/ClientesScreen';
import JogoDaVelhaScreen from './screens/JogoDaVelhaScreen';
import JogoMultiplayerScreen from './screens/JogoMultiplayerScreen';

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [tela, setTela] = useState('home'); // 'home' | 'clientes' | 'jogo' | 'multi'

  // Recupera a sessão salva no aparelho
  useEffect(() => {
    AsyncStorage.getItem('usuario_logado')
      .then((nome) => setUsuario(nome))
      .catch(() => {})
      .finally(() => setCarregando(false));
  }, []);

  // Botão "voltar" do Android: volta para o início em vez de fechar o app
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (usuario && tela !== 'home') {
        setTela('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [usuario, tela]);

  const entrar = async (nome) => {
    try { await AsyncStorage.setItem('usuario_logado', nome); } catch (e) {}
    setTela('home');
    setUsuario(nome);
  };

  const sair = async () => {
    try { await AsyncStorage.removeItem('usuario_logado'); } catch (e) {}
    setUsuario(null);
    setTela('home');
  };

  let conteudo;
  if (carregando) {
    conteudo = (
      <View style={styles.centro}>
        <ActivityIndicator size="large" />
      </View>
    );
  } else if (!usuario) {
    conteudo = <LoginScreen onEntrar={entrar} />;
  } else if (tela === 'clientes') {
    conteudo = <ClientesScreen onVoltar={() => setTela('home')} />;
  } else if (tela === 'jogo') {
    conteudo = <JogoDaVelhaScreen onVoltar={() => setTela('home')} />;
  } else if (tela === 'multi') {
    conteudo = <JogoMultiplayerScreen usuario={usuario} onVoltar={() => setTela('home')} />;
  } else {
    conteudo = (
      <HomeScreen
        usuario={usuario}
        onClientes={() => setTela('clientes')}
        onJogo={() => setTela('jogo')}
        onMultiplayer={() => setTela('multi')}
        onSair={sair}
      />
    );
  }

  return (
    <SafeAreaProvider>
      <PaperProvider>{conteudo}</PaperProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});