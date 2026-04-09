import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, Alert, SafeAreaView, Platform, TouchableOpacity } from 'react-native';
import axios from 'axios';
import ListaProdutos from './src/components/ListaProdutos';
import Carrinho from './src/components/Carrinho';

const API_URL = 'http://127.0.0.1:3001';

export default function App() {
  const [produtos, setProdutos] = useState([]);
  const [carrinho, setCarrinho] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [finalizando, setFinalizando] = useState(false);
  const [percentualDesconto, setPercentualDesconto] = useState(0);
  
  // NOVO: Estado para controlar a tela de sucesso
  const [vendaSucesso, setVendaSucesso] = useState(false);

  useEffect(() => {
    buscarProdutos();
  }, []);

  async function buscarProdutos() {
    try {
      setCarregando(true);
      const resposta = await axios.get(`${API_URL}/produtos`);
      setProdutos(resposta.data);
    } catch (erro) {
      Alert.alert('Erro', 'Não foi possível carregar os produtos do banco.');
    } finally {
      setCarregando(false);
    }
  }

  function adicionarAoCarrinho(produto) {
    const itemExistente = carrinho.find(item => item.id === produto.id);
    if (itemExistente) {
      setCarrinho(carrinho.map(item =>
        item.id === produto.id ? { ...item, quantidade: item.quantidade + 1 } : item
      ));
    } else {
      setCarrinho([...carrinho, { ...produto, quantidade: 1 }]);
    }
  }

  function removerDoCarrinho(produtoId) {
    const item = carrinho.find(i => i.id === produtoId);
    if (!item) return;
    if (item.quantidade > 1) {
      setCarrinho(carrinho.map(i =>
        i.id === produtoId ? { ...i, quantidade: i.quantidade - 1 } : i
      ));
    } else {
      setCarrinho(carrinho.filter(i => i.id !== produtoId));
    }
  }

  async function finalizarVenda(totalComDesconto) {
    if (carrinho.length === 0) return;
    setFinalizando(true);

    const dadosDaVenda = {
      itens: carrinho.map(item => ({
        produto_id: item.id,
        quantidade: item.quantidade,
        preco_unit: item.preco
      })),
      total: totalComDesconto
    };

    try {
      await axios.post(`${API_URL}/vendas`, dadosDaVenda);
      
      // Limpa os dados
      setCarrinho([]);
      setPercentualDesconto(0); 
      buscarProdutos(); 
      
      // NOVO: Exibe a tela de sucesso em vez do Alert!
      setVendaSucesso(true);

    } catch (erro) {
      Alert.alert('Ops! ❌', 'Erro ao finalizar venda.');
    } finally {
      setFinalizando(false);
    }
  }

  // NOVO: Função para voltar à tela inicial de vendas
  function iniciarNovaVenda() {
    setVendaSucesso(false);
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.cabecalho}>
        <Text style={styles.tituloCabecalho}>Ponto de Venda</Text>
      </View>

      <View style={styles.conteudo}>
        {carregando ? (
          <ActivityIndicator size="large" color="#2c3e50" style={{ marginTop: 50 }} />
        ) : vendaSucesso ? (
          /* NOVO: TELA DE SUCESSO */
          <View style={styles.telaSucesso}>
            <Text style={styles.iconeSucesso}>🎉</Text>
            <Text style={styles.tituloSucesso}>Compra Finalizada!</Text>
            <Text style={styles.textoSucesso}>A venda foi registrada e o estoque atualizado.</Text>
            
            <TouchableOpacity style={styles.btnNovaVenda} onPress={iniciarNovaVenda}>
              <Text style={styles.txtBtnNovaVenda}>Fazer Nova Venda</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* TELA NORMAL DE VENDAS */
          <>
            <ListaProdutos 
              produtos={produtos} 
              aoAdicionarAoCarrinho={adicionarAoCarrinho} 
            />
            <Carrinho 
              itens={carrinho}
              aoAdicionar={adicionarAoCarrinho}
              aoRemover={removerDoCarrinho}
              aoFinalizar={finalizarVenda}
              finalizando={finalizando}
              aplicarDesconto={setPercentualDesconto}
              percentualDesconto={percentualDesconto}
            />
          </>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5', paddingTop: Platform.OS === 'android' ? 25 : 0 },
  cabecalho: { backgroundColor: '#2c3e50', padding: 20, alignItems: 'center' },
  tituloCabecalho: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  conteudo: { flex: 1, padding: 15 },
  
  /* Estilos da Tela de Sucesso */
  telaSucesso: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    elevation: 3,
  },
  iconeSucesso: { fontSize: 60, marginBottom: 10 },
  tituloSucesso: { fontSize: 24, fontWeight: 'bold', color: '#27ae60', marginBottom: 10 },
  textoSucesso: { fontSize: 16, color: '#7f8c8d', textAlign: 'center', marginBottom: 30 },
  btnNovaVenda: { backgroundColor: '#2980b9', paddingVertical: 15, paddingHorizontal: 30, borderRadius: 8 },
  txtBtnNovaVenda: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});