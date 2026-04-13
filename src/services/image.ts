import * as ImageManipulator from 'expo-image-manipulator';
import { File, Paths, Directory } from 'expo-file-system/next';

export async function compressAndEncode(uri: string): Promise<string> {
  const manipulated = await ImageManipulator.manipulateAsync(
    uri,
    [{ resize: { width: 1024 } }],
    { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG }
  );

  const file = new File(manipulated.uri);
  const base64 = file.base64();
  return base64;
}

export async function savePhoto(uri: string, filename: string): Promise<string> {
  const photosDir = new Directory(Paths.document, 'photos');
  if (!photosDir.exists) {
    photosDir.create();
  }

  const source = new File(uri);
  const dest = new File(photosDir, filename);
  source.copy(dest);
  return dest.uri;
}
