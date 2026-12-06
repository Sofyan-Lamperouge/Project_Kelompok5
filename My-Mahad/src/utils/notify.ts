import { Alert, Platform, ToastAndroid } from 'react-native'

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : 'Terjadi kesalahan')

export const toast = {
  success(message: string) {
    if (Platform.OS === 'android') ToastAndroid.show(message, ToastAndroid.SHORT)
    else if (Platform.OS === 'web') window.alert(message)
    else Alert.alert('Berhasil', message)
  },
  error(message: string) {
    if (Platform.OS === 'web') window.alert(message)
    else Alert.alert('Gagal', message)
  },
}

export function confirm(title: string, message: string, confirmText = 'Hapus'): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`))
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Batal', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmText, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    )
  })
}