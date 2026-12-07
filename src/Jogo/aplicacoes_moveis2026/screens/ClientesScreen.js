import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet } from 'react-native';
import {
  Appbar,
  TextInput,
  Button,
  Card,
  Text,
  IconButton,
  Dialog,
  Portal,
  HelperText,
  Searchbar,
} from 'react-native-paper';
import {
  listarClientes,
  criarCliente,
  atualizarCliente,
  excluirCliente,
} from '../firebase';

const VAZIO = { nome: '', telefone: '', email: '' };

export default function ClientesScreen({ onVoltar }) {
  const [clientes, setClientes] = useState([]);
  const [busca, setBusca] = useState('');
  const [form, setForm] = useState(VAZIO);
  const [editandoId, setEditandoId] = useState(null);
  const [formAberto, setFormAberto] = useState(false);
  const [paraExcluir, setParaExcluir] = useState(null);
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  // Carrega a lista do Firestore
  const carregar = async () => {
    try {
      setClientes(await listarClientes());
      setErro('');
    } catch (e) {
      setErro('Erro ao carregar clientes: ' + e.message);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  const abrirNovo = () => {
    setForm(VAZIO);
    setEditandoId(null);
    setErro('');
    setFormAberto(true);
  };

  const abrirEdicao = (c) => {
    setForm({ nome: c.nome || '', telefone: c.telefone || '', email: c.email || '' });
    setEditandoId(c.id);
    setErro('');
    setFormAberto(true);
  };

  const salvar = async () => {
    if (!form.nome.trim()) {
      setErro('O nome é obrigatório.');
      return;
    }
    setSalvando(true);
    setErro('');
    const dados = {
      nome: form.nome.trim(),
      telefone: form.telefone.trim(),
      email: form.email.trim(),
    };
    try {
      if (editandoId) {
        await atualizarCliente(editandoId, dados);
      } else {
        await criarCliente(dados);
      }
      setFormAberto(false);
      await carregar();
    } catch (e) {
      setErro('Erro ao salvar: ' + e.message);
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async () => {
    try {
      await excluirCliente(paraExcluir.id);
      await carregar();
    } catch (e) {
      setErro('Erro ao excluir: ' + e.message);
    }
    setParaExcluir(null);
  };

  const termo = busca.trim().toLowerCase();
  const filtrados = termo
    ? clientes.filter(
        (c) =>
          (c.nome || '').toLowerCase().includes(termo) ||
          (c.email || '').toLowerCase().includes(termo) ||
          (c.telefone || '').includes(termo)
      )
    : clientes;

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={onVoltar} />
        <Appbar.Content title="Clientes" />
        <Appbar.Action icon="plus" onPress={abrirNovo} />
      </Appbar.Header>

      <Searchbar
        placeholder="Buscar cliente"
        value={busca}
        onChangeText={setBusca}
        style={styles.busca}
      />
      {!formAberto && !!erro && <HelperText type="error">{erro}</HelperText>}

      <FlatList
        data={filtrados}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ padding: 12 }}
        ListEmptyComponent={
          <Text style={styles.vazio}>
            {termo ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado.'}
          </Text>
        }
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Title
              title={item.nome}
              subtitle={[item.telefone, item.email].filter(Boolean).join(' • ')}
              right={() => (
                <View style={{ flexDirection: 'row' }}>
                  <IconButton icon="pencil" onPress={() => abrirEdicao(item)} />
                  <IconButton icon="delete" onPress={() => setParaExcluir(item)} />
                </View>
              )}
            />
          </Card>
        )}
      />

      <Portal>
        <Dialog visible={formAberto} onDismiss={() => setFormAberto(false)}>
          <Dialog.Title>{editandoId ? 'Editar cliente' : 'Novo cliente'}</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Nome *"
              value={form.nome}
              onChangeText={(v) => setForm({ ...form, nome: v })}
              mode="outlined"
              style={styles.campo}
            />
            <TextInput
              label="Telefone"
              value={form.telefone}
              onChangeText={(v) => setForm({ ...form, telefone: v })}
              keyboardType="phone-pad"
              mode="outlined"
              style={styles.campo}
            />
            <TextInput
              label="E-mail"
              value={form.email}
              onChangeText={(v) => setForm({ ...form, email: v })}
              keyboardType="email-address"
              autoCapitalize="none"
              mode="outlined"
              style={styles.campo}
            />
            <HelperText type="error" visible={!!erro}>
              {erro}
            </HelperText>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setFormAberto(false)}>Cancelar</Button>
            <Button onPress={salvar} loading={salvando} disabled={salvando}>
              Salvar
            </Button>
          </Dialog.Actions>
        </Dialog>

        <Dialog visible={!!paraExcluir} onDismiss={() => setParaExcluir(null)}>
          <Dialog.Title>Excluir cliente</Dialog.Title>
          <Dialog.Content>
            <Text>Deseja excluir "{paraExcluir?.nome}"? Esta ação não pode ser desfeita.</Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setParaExcluir(null)}>Cancelar</Button>
            <Button onPress={excluir}>Excluir</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  busca: { margin: 12, marginBottom: 0 },
  card: { marginBottom: 8 },
  campo: { marginBottom: 8 },
  vazio: { textAlign: 'center', marginTop: 40, color: '#888' },
});
