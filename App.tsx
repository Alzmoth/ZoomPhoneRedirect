import React, { useState } from 'react';
import {
  Linking,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const DEFAULT_NUMBER = '+905551234567';

export default function App() {
  const [number, setNumber] = useState(DEFAULT_NUMBER);
  const [log, setLog] = useState('Hazır. Bir numara girip butona basın.');

  // Log alanına zaman damgalı satır ekler.
  const appendLog = (line: string) => {
    const time = new Date().toLocaleTimeString();
    setLog((prev) => `[${time}] ${line}\n${prev}`);
  };

  // Ortak açma mantığı.
  //
  // ÖNEMLİ: Burada bilerek Linking.canOpenURL KULLANMIYORUZ.
  // Android 11+ (API 30) "package visibility" kısıtlaması yüzünden
  // custom scheme'ler (zoomphonecall:// gibi) için canOpenURL,
  // <queries> tanımlanmadıkça false dönebilir ve bizi yanıltır.
  // Bunun yerine doğrudan openURL çağırıp try/catch ile hatayı yakalıyoruz.
  const openUrl = async (url: string, successMsg: string, failMsg: string) => {
    appendLog(`Deneniyor: ${url}`);
    try {
      await Linking.openURL(url);
      appendLog(successMsg);
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      appendLog(`${failMsg} (${detail})`);
    }
  };

  const callWithZoom = () => {
    const url = `zoomphonecall://${number}`;
    openUrl(
      url,
      'zoomphonecall:// tetiklendi',
      'Zoom açılamadı — uygulama kurulu ve oturum açık mı?',
    );
  };

  const callWithTel = () => {
    const url = `tel:${number}`;
    openUrl(
      url,
      'tel:// tetiklendi (seçim ekranı çıkabilir)',
      'tel:// açılamadı',
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Zoom Phone Test</Text>

        <Text style={styles.label}>Telefon Numarası (E.164)</Text>
        <TextInput
          style={styles.input}
          value={number}
          onChangeText={setNumber}
          placeholder="+905551234567"
          placeholderTextColor="#999"
          keyboardType="phone-pad"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TouchableOpacity
          style={[styles.button, styles.zoomButton]}
          onPress={callWithZoom}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Zoom ile Ara</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.telButton]}
          onPress={callWithTel}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Telefon ile Ara (tel:)</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Durum / Log</Text>
        <View style={styles.logBox}>
          <Text style={styles.logText}>{log}</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0d12',
  },
  content: {
    padding: 24,
    paddingTop: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 32,
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    color: '#9aa0aa',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#1a1e27',
    color: '#ffffff',
    fontSize: 18,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#2a2f3a',
  },
  button: {
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 16,
  },
  zoomButton: {
    backgroundColor: '#2d8cff',
  },
  telButton: {
    backgroundColor: '#374151',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  logBox: {
    backgroundColor: '#11141b',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2a2f3a',
    minHeight: 160,
  },
  logText: {
    color: '#cbd2dc',
    fontSize: 13,
    fontFamily: 'monospace',
    lineHeight: 20,
  },
});
