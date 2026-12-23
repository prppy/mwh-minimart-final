import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Pressable,
} from "react-native";
import { Text } from "@/components/ui/text";
import { Heading } from "@/components/ui/heading";
import { Button, ButtonText, ButtonIcon } from "@/components/button";
import { VStack } from "@/components/ui/vstack";
import { HStack } from "@/components/ui/hstack";
import { Card } from "@/components/ui/card";
import { Plus, Trash2, Eye } from "lucide-react-native";
import DiscardDialogue from "@/components/dialogue/custom-discard-dialogue";
import ErrorDialogue from "@/components/dialogue/custom-error-dialogue";
import api from "@/utils/api";
import * as ImagePicker from "expo-image-picker";

// Get the backend URL for displaying uploaded images
const BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL?.replace('/api', '') ?? "http://localhost:3000";

interface ScreensaverImage {
  id: number;
  imageUrl: string;
  displayOrder: number;
  createdAt: string;
}

export default function ScreensaverManager() {
  const [images, setImages] = useState<ScreensaverImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  // React Native's Alert does nothing on the website, so messages use a dialog
  const [message, setMessage] = useState({ open: false, heading: "", text: "" });

  const showMessage = (heading: string, text: string) =>
    setMessage({ open: true, heading, text });

  useEffect(() => {
    fetchImages();
  }, []);

  const fetchImages = async () => {
    try {
      setLoading(true);
      const response = await api.get("/screensaver-images");
      setImages(response.data);
    } catch (error: any) {
      showMessage("Error", "Failed to fetch screensaver images");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePickImage = async () => {
    try {
      // Request permission
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow access to your photo library"
        );
        return;
      }

      // Pick image
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: "images" as any,
        allowsEditing: true,
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]) {
        await uploadImage(result.assets[0]);
      }
    } catch (error) {
      console.error("Error picking image:", error);
      showMessage("Error", "Failed to pick image");
    }
  };

  const uploadImage = async (asset: any) => {
    try {
      setUploading(true);

      // Create FormData
      const formData = new FormData();
      
      // For web, we can use base64
      if (asset.base64) {
        const blob = await (await fetch(`data:image/jpeg;base64,${asset.base64}`)).blob();
        formData.append("image", blob, "screensaver.jpg");
      } else {
        // For mobile
        const file = {
          uri: asset.uri,
          type: "image/jpeg",
          name: "screensaver.jpg",
        } as any;
        formData.append("image", file);
      }

      const response = await api.post("/screensaver-images", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      showMessage("Image added", "It will show in the screensaver.");
      await fetchImages();
    } catch (error: any) {
      console.error("Upload error:", error);
      
      // Check if it's the database table missing error
      if (error.response?.status === 503) {
        Alert.alert(
          "Database Setup Required",
          "The screensaver database table hasn't been created yet. Please ask your developer to run the SQL migration:\n\n" +
          "Go to Supabase SQL Editor and run:\n" +
          "CREATE TABLE IF NOT EXISTS \"MWH_Screensaver_Image\" (...)\n\n" +
          "For now, the screensaver will use default images.",
          [{ text: "OK" }]
        );
      } else {
        showMessage("Upload failed", error.message || "Failed to upload image");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteImage = async () => {
    const id = deletingId;
    setDeletingId(null);
    try {
      await api.delete(`/screensaver-images/${id}`);
      await fetchImages();
    } catch (error) {
      showMessage("Delete failed", "The image could not be deleted. Please try again.");
      console.error(error);
    }
  };

  const handlePreview = (imageUrl: string) => {
    Alert.alert("Image Preview", imageUrl, [{ text: "Close" }]);
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text className="mt-4 text-gray-600">Loading images...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-gray-50">
      <DiscardDialogue
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onDiscard={handleDeleteImage}
        heading="Delete this image?"
        message="It will no longer show in the screensaver."
        confirmLabel="Delete"
      />
      <ErrorDialogue
        isOpen={message.open}
        onClose={() => setMessage((m) => ({ ...m, open: false }))}
        errorHeading={message.heading}
        errorMessage={message.text}
      />
      <VStack className="p-6" space="lg">
        {/* Header */}
        <VStack space="sm">
          <Heading size="2xl" className="text-indigoscale-900">
            Screensaver Manager
          </Heading>
          <Text className="text-gray-600">
            Manage images that will rotate on the screensaver. Add or remove
            images as needed.
          </Text>
        </VStack>

        {/* Add Image Button */}
        <Card className="p-4 bg-white">
          <VStack space="md">
            <HStack className="justify-between items-center">
              <VStack className="flex-1">
                <Heading size="md" className="text-indigoscale-900">
                  Add New Image
                </Heading>
                <Text className="text-gray-600 text-sm">
                  Upload images for the screensaver rotation
                </Text>
              </VStack>
              <Button
                onPress={handlePickImage}
                disabled={uploading}
                className="bg-indigoscale-700"
              >
                <ButtonIcon as={Plus} className="text-white" />
                <ButtonText className="text-white">
                  {uploading ? "Uploading..." : "Add Image"}
                </ButtonText>
              </Button>
            </HStack>
          </VStack>
        </Card>

        {/* Images Grid */}
        <VStack space="md">
          <HStack className="justify-between items-center">
            <Heading size="lg" className="text-indigoscale-900">
              Current Images ({images.length})
            </Heading>
          </HStack>

          {images.length === 0 ? (
            <Card className="p-8 bg-white">
              <VStack className="items-center" space="sm">
                <Eye size={48} color="#9CA3AF" />
                <Text className="text-gray-600 text-center">
                  No screensaver images yet. Add your first image above.
                </Text>
                <Text className="text-gray-500 text-sm text-center">
                  Default images will be used until you add custom ones.
                </Text>
              </VStack>
            </Card>
          ) : (
            <VStack space="md">
              {images.map((image) => (
                <Card key={image.id} className="p-4 bg-white">
                  <HStack space="md" className="items-center">
                    {/* Image Preview */}
                    <Pressable onPress={() => handlePreview(image.imageUrl)}>
                      <Image
                        source={{ uri: `${BACKEND_URL}${image.imageUrl}` }}
                        style={{
                          width: 120,
                          height: 80,
                          borderRadius: 8,
                        }}
                        resizeMode="cover"
                      />
                    </Pressable>

                    {/* Image Info */}
                    <VStack className="flex-1" space="xs">
                      <Text className="text-sm font-semibold text-gray-900">
                        Image #{image.displayOrder}
                      </Text>
                      <Text className="text-xs text-gray-500">
                        Added: {new Date(image.createdAt).toLocaleDateString()}
                      </Text>
                    </VStack>

                    {/* Actions */}
                    <VStack space="xs">
                      <Button
                        action="negative"
                        variant="outline"
                        size="sm"
                        onPress={() => setDeletingId(image.id)}
                      >
                        <ButtonIcon as={Trash2} className="text-destructive" />
                        <ButtonText className="text-destructive">Delete</ButtonText>
                      </Button>
                    </VStack>
                  </HStack>
                </Card>
              ))}
            </VStack>
          )}
        </VStack>

        {/* Info Card */}
        <Card className="p-4 bg-blue-50 border border-blue-200">
          <VStack space="sm">
            <Heading size="sm" className="text-blue-900">
              ℹ️ How it works
            </Heading>
            <Text className="text-blue-800 text-sm">
              • Images rotate automatically every 5 seconds
            </Text>
            <Text className="text-blue-800 text-sm">
              • Screensaver activates after 5 minutes of inactivity
            </Text>
            <Text className="text-blue-800 text-sm">
              • You can add as many images as you want (minimum 1)
            </Text>
            <Text className="text-blue-800 text-sm">
              • Any interaction exits the screensaver
            </Text>
          </VStack>
        </Card>
      </VStack>
    </ScrollView>
  );
}
