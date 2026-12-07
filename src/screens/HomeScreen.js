import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, Card } from 'react-native-paper';

export default function HomeScreen({ usuario, onClientes, onJogo, onMultiplayer, onSair }) {
  return (
    <View style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.ola}>Olá! 👋</Text>
          <Text>Você está logado como:</Text>
          <Text style={styles.email}>{usuario}</Text>
        </Card.Content>
      </Card>

      <Button mode="contained" icon="account-group" onPress={onClientes} style={styles.botao}>
        Clientes
      </Button>
      <Button mode="contained" icon="gamepad-variant" onPress={onJogo} style={styles.botao}>
        Jogo da Velha
      </Button>
      <Button mode="contained" icon="account-multiple" onPress={onMultiplayer} style={styles.botao}>
        Jogo da Velha Online
      </Button>
      <Button mode="outlined" icon="logout" onPress={onSair} style={styles.botao}>
        Sair
      </Button>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  card: { marginBottom: 24 },
  ola: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  email: { fontSize: 16, fontWeight: 'bold', marginTop: 4 },
  botao: { marginBottom: 12 },
});
