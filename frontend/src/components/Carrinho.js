import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

export default function Carrinho({ itens, aoRemover, aoAdicionar, aoFinalizar, finalizando, aplicarDesconto, percentualDesconto }) {
  
  const subtotal = itens.reduce((acc, item) => acc + (item.preco * item.quantidade), 0);
  
  // Calcula o valor do desconto com base na porcentagem escolhida
  const valorDesconto = subtotal * (percentualDesconto / 100);
  const total = Math.max(0, subtotal - valorDesconto);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Seu Carrinho</Text>

      {itens.length === 0 ? (
        <Text style={styles.vazio}>Carrinho vazio. Adicione algo!</Text>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView style={styles.listaItens}>
            {itens.map(item => (
              <View key={item.id} style={styles.item}>
                <Text style={styles.nome}>{item.nome}</Text>
                
                <View style={styles.controles}>
                  <TouchableOpacity onPress={() => aoRemover(item.id)} style={styles.btnQtd}>
                    <Text style={styles.txtBtnQtd}>-</Text>
                  </TouchableOpacity>
                  
                  <Text style={styles.qtd}>{item.quantidade}</Text>
                  
                  <TouchableOpacity onPress={() => aoAdicionar(item)} style={styles.btnQtd}>
                    <Text style={styles.txtBtnQtd}>+</Text>
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.subtotal}>R$ {(item.preco * item.quantidade).toFixed(2)}</Text>
              </View>
            ))}
          </ScrollView>

          {/* ÁREA DE DESCONTO EM PORCENTAGEM */}
          <View style={styles.areaDesconto}>
            <Text style={styles.textoDescontoLabel}>Desconto:</Text>
            <View style={styles.botoesDesconto}>
              <TouchableOpacity 
                style={[styles.btnDesconto, percentualDesconto === 10 && styles.btnDescontoAtivo]} 
                onPress={() => aplicarDesconto(10)}
              >
                <Text style={styles.txtBtnDesconto}>10%</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.btnDesconto, percentualDesconto === 20 && styles.btnDescontoAtivo]} 
                onPress={() => aplicarDesconto(20)}
              >
                <Text style={styles.txtBtnDesconto}>20%</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.btnDescontoZerar, percentualDesconto === 0 && styles.btnZerarAtivo]} 
                onPress={() => aplicarDesconto(0)}
              >
                <Text style={styles.txtBtnDesconto}>Nenhum</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.rodape}>
            <View style={styles.resumoValores}>
              <Text style={styles.textoSubtotal}>Subtotal: R$ {subtotal.toFixed(2)}</Text>
              {percentualDesconto > 0 && (
                <Text style={styles.textoDescontoAplicado}>
                  - Desconto ({percentualDesconto}%): R$ {valorDesconto.toFixed(2)}
                </Text>
              )}
              <Text style={styles.totalTexto}>Total: R$ {total.toFixed(2)}</Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.btnFinalizar, finalizando && styles.btnDesabilitado]}
              onPress={() => aoFinalizar(total)}
              disabled={finalizando}
            >
              <Text style={styles.txtFinalizar}>
                {finalizando ? 'Processando...' : 'Finalizar Venda'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#fff', padding: 15, borderRadius: 8, elevation: 3, flex: 1 },
  titulo: { fontSize: 18, fontWeight: 'bold', marginBottom: 10, color: '#2c3e50' },
  vazio: { textAlign: 'center', color: '#888', fontStyle: 'italic', marginTop: 20 },
  listaItens: { flex: 1, marginBottom: 10 },
  item: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, borderBottomWidth: 1, borderColor: '#eee', paddingBottom: 10 },
  nome: { flex: 1, fontSize: 14 },
  controles: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 10 },
  btnQtd: { backgroundColor: '#ecf0f1', width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  txtBtnQtd: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  qtd: { marginHorizontal: 10, fontSize: 16 },
  subtotal: { fontWeight: 'bold' },
  
  /* Estilos do Desconto em Porcentagem */
  areaDesconto: { marginBottom: 15, paddingVertical: 10, borderTopWidth: 1, borderColor: '#eee' },
  textoDescontoLabel: { fontSize: 14, fontWeight: 'bold', marginBottom: 8, color: '#7f8c8d' },
  botoesDesconto: { flexDirection: 'row', gap: 10 },
  btnDesconto: { flex: 1, backgroundColor: '#bdc3c7', padding: 10, borderRadius: 5, alignItems: 'center' },
  btnDescontoAtivo: { backgroundColor: '#f39c12' }, // Fica laranja quando selecionado
  btnDescontoZerar: { flex: 1, backgroundColor: '#bdc3c7', padding: 10, borderRadius: 5, alignItems: 'center' },
  btnZerarAtivo: { backgroundColor: '#95a5a6' },
  txtBtnDesconto: { color: '#fff', fontWeight: 'bold' },
  
  rodape: { borderTopWidth: 2, borderColor: '#2c3e50', paddingTop: 10 },
  resumoValores: { marginBottom: 15 },
  textoSubtotal: { fontSize: 14, color: '#7f8c8d', textAlign: 'right' },
  textoDescontoAplicado: { fontSize: 14, color: '#e74c3c', textAlign: 'right', fontWeight: 'bold' },
  totalTexto: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', textAlign: 'right', marginTop: 5 },
  
  btnFinalizar: { backgroundColor: '#2980b9', padding: 15, borderRadius: 8, alignItems: 'center' },
  btnDesabilitado: { backgroundColor: '#bdc3c7' },
  txtFinalizar: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});