import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";
import api from "@/utils/api";

// Empty when the server also serves the website, so paths stay as they are
const SERVER_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL?.replace("/api", "") ?? "http://localhost:3000";

/** Uploaded pictures are saved as a path on the server, older ones as a full link */
export const resolveImageUrl = (imageUrl?: string | null) =>
  imageUrl?.startsWith("/uploads/") ? `${SERVER_URL}${imageUrl}` : imageUrl || "";

/** Returns the path to save, or null if the person picked nothing */
export const pickAndUploadImage = async (): Promise<string | null> => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [4, 3],
    quality: 1,
  });
  if (result.canceled || !result.assets[0]) return null;

  const { file, uri, mimeType } = result.assets[0];
  const form = new FormData();
  if (Platform.OS === "web" && file) {
    form.append("image", file);
  } else {
    // React Native reads the file from its address
    form.append("image", { uri, name: "picture", type: mimeType ?? "image/jpeg" } as any);
  }
  const response = await api.upload("images", form);
  return response.data.data.imageUrl;
};
