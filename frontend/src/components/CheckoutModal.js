import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';

export default function CheckoutModal({ visivel, fecharModal, itens, total, aoConfirmarPagamento, processando }) {
  return (
    <Modal visible={visivel} animationType="slide" transparent={true}>
      <View style={styles.fundoModal}>
        <View style={styles.caixaModal}>
          <Text style={styles.titulo}> Fechamento de Venda</Text>
          
          <Text style={styles.subtitulo}>Resumo da Compra:</Text>
          {itens.map(item => (
            <View key={item.id} style={styles.linhaResumo}>
              <Text>{item.quantidade}x {item.nome}</Text>
              <Text>R$ {(item.preco * item.quantidade).toFixed(2)}</Text>
            </View>
          ))}

          <View style={styles.linhaTotal}>
            <Text style={styles.textoTotal}>Total a Faturar:</Text>
            <Text style={styles.valorTotal}>R$ {total.toFixed(2)}</Text>
          </View>

          {processando ? (
            <ActivityIndicator size="large" color="#27ae60" style={{ marginVertical: 20 }} />
          ) : (
            <View style={styles.botoesContainer}>
              <TouchableOpacity style={styles.btnCancelar} onPress={fecharModal}>
                <Text style={styles.txtBtnCancelar}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.btnConfirmar} onPress={aoConfirmarPagamento}>
                <Text style={styles.txtBtnConfirmar}>Confirmar Faturamento</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  caixaModal: { backgroundColor: '#fff', padding: 25, borderTopLeftRadius: 20, borderTopRightRadius: 20, elevation: 10 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15, textAlign: 'center' },
  subtitulo: { fontSize: 16, fontWeight: 'bold', marginBottom: 10 },
  linhaResumo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  linhaTotal: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15, paddingTop: 15, borderTopWidth: 1, borderColor: '#ccc' },
  textoTotal: { fontSize: 18, fontWeight: 'bold' },
  valorTotal: { fontSize: 18, fontWeight: 'bold', color: '#27ae60' },
  botoesContainer: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 25 },
  btnCancelar: { flex: 1, backgroundColor: '#e74c3c', padding: 15, borderRadius: 8, marginRight: 10, alignItems: 'center' },
  txtBtnCancelar: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  btnConfirmar: { flex: 2, backgroundColor: '#27ae60', padding: 15, borderRadius: 8, alignItems: 'center' },
  txtBtnConfirmar: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});