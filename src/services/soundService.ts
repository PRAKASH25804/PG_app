import { Platform } from 'react-native';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';

let cachedPlayer: AudioPlayer | null = null;
let audioConfigured = false;

export async function playBookingConfirmationChime(): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    if (!audioConfigured) {
      await setAudioModeAsync({
        playsInSilentMode: true,
        interruptionMode: 'mixWithOthers',
      });
      audioConfigured = true;
    }

    if (!cachedPlayer) {
      cachedPlayer = createAudioPlayer(require('../../assets/sounds/booking_confirm.wav'));
    } else {
      await cachedPlayer.seekTo(0);
    }
    cachedPlayer.play();
  } catch {
    // Fail silently if audio session is unavailable
  }
}
