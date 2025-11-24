import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

const FS: any = FileSystem; 

export async function pickImage() {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  
  if (status !== 'granted') {
    alert('Necesitamos permisos para acceder a la librería de fotos.');
    return null;
  }

  let result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images, 
    allowsEditing: true,
    aspect: [4, 3],
    quality: 1,
  });

  if (!result.canceled) {
    return result.assets[0].uri; 
  }
  return null;
}

export async function savePhoto(tempUri: string): Promise<string> {
  return tempUri;
}

export async function deletePhoto(uri: string) {
    try {
        await FS.deleteAsync(uri, { idempotent: true });
    } catch (e) {
        console.warn('Error al intentar borrar foto:', e);
    }
}