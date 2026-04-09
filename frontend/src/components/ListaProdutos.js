import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

export default function ListaProdutos({ produtos, aoAdicionarAoCarrinho }) {
  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Produtos Disponíveis</Text>
      
      <ScrollView horizontal={true} showsHorizontalScrollIndicator={false}>
        {produtos.map((produto) => (
          <View key={produto.id} style={styles.card}>
            <Text style={styles.nome}>{produto.nome}</Text>
            <Text style={styles.preco}>R$ {parseFloat(produto.preco).toFixed(2)}</Text>
            
            <Text style={[styles.estoque, produto.estoque === 0 && styles.semEstoque]}>
              {produto.estoque > 0 ? `Estoque: ${produto.estoque}` : 'Sem estoque'}
            </Text>

            <TouchableOpacity 
              style={[styles.botao, produto.estoque === 0 && styles.botaoDesabilitado]}
              disabled={produto.estoque === 0}
              onPress={() => aoAdicionarAoCarrinho(produto)}
            >
              <Text style={styles.textoBotao}>
                {produto.estoque === 0 ? 'Esgotado' : '+ Adicionar'}
              </Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  titulo: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#2c3e50' },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginRight: 15,
    width: 150,
    elevation: 3,
  },
  nome: { fontSize: 16, fontWeight: 'bold' },
  preco: { fontSize: 16, color: '#27ae60', marginVertical: 5 },
  estoque: { fontSize: 12, color: '#888', marginBottom: 10 },
  semEstoque: { color: '#e74c3c', fontWeight: 'bold' },
  botao: { backgroundColor: '#27ae60', padding: 10, borderRadius: 5, alignItems: 'center' },
  botaoDesabilitado: { backgroundColor: '#bdc3c7' },
  textoBotao: { color: '#fff', fontWeight: 'bold' }
});