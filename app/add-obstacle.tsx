import AsyncStorage from "@react-native-async-storage/async-storage";
import { CameraView, useCameraPermissions } from "expo-camera";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";

interface Obstacle {
  id: string;
  title: string;
  description: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  imageUri?: string;
  createdAt: Date;
}

const STORAGE_KEY = "@obstacles";

export default function AddObstacleScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [permission, requestPermission] = useCameraPermissions();
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [showCamera, setShowCamera] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const router = useRouter();

  if (!permission) {
    return <ThemedView />;
  }

  if (!permission.granted) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText style={styles.message}>
          L&apos;accès à l&apos;appareil photo est nécessaire
        </ThemedText>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <ThemedText style={styles.buttonText}>
            Autoriser l&apos;appareil photo
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        let coordinates = undefined;

        if (status === "granted") {
          const currentLocation = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          });
          coordinates = {
            latitude: currentLocation.coords.latitude,
            longitude: currentLocation.coords.longitude,
          };
        }

        const photo = await cameraRef.current.takePictureAsync();
        setCapturedPhoto(photo.uri);
        setShowCamera(false);

        if (coordinates) {
          setLatitude(coordinates.latitude.toString());
          setLongitude(coordinates.longitude.toString());
        }

        Alert.alert(
          "Photo prise !",
          coordinates
            ? "Photo et position GPS capturées avec succès"
            : "Photo prise (position GPS non disponible)"
        );
      } catch (error) {
        Alert.alert("Erreur", "Impossible de prendre la photo" + `${error}`);
      }
    }
  };

  const saveObstacle = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Erreur", "Veuillez remplir le titre et la description");
      return;
    }

    try {
      const storedObstacles = await AsyncStorage.getItem(STORAGE_KEY);
      const obstacles: Obstacle[] = storedObstacles
        ? JSON.parse(storedObstacles)
        : [];

      const newObstacle: Obstacle = {
        id: Date.now().toString(),
        title: title.trim(),
        description: description.trim(),
        imageUri: capturedPhoto || undefined,
        createdAt: new Date(),
      };

      if (latitude && longitude) {
        const lat = parseFloat(latitude);
        const lng = parseFloat(longitude);
        if (!isNaN(lat) && !isNaN(lng)) {
          newObstacle.coordinates = {
            latitude: lat,
            longitude: lng,
          };
        }
      }

      obstacles.unshift(newObstacle);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(obstacles));

      Alert.alert("Succès", "Obstacle ajouté avec succès", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert(
        "Erreur",
        "Impossible de sauvegarder l'obstacle" + `${error}`
      );
    }
  };

  if (showCamera) {
    return (
      <ThemedView style={styles.cameraContainer}>
        <CameraView style={styles.camera} ref={cameraRef}>
          <View style={styles.cameraButtonContainer}>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={takePicture}
            >
              <ThemedText style={styles.captureButtonText}>📷</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => setShowCamera(false)}
            >
              <ThemedText style={styles.cancelButtonText}>Annuler</ThemedText>
            </TouchableOpacity>
          </View>
        </CameraView>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Nouvel obstacle
        </ThemedText>
      </ThemedView>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText style={styles.label}>Titre de l&apos;obstacle</ThemedText>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="Ex: Feu tricolore à démonter"
          placeholderTextColor="#999"
        />

        <ThemedText style={styles.label}>Description</ThemedText>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Décrivez l'obstacle en détail..."
          placeholderTextColor="#999"
          multiline
          numberOfLines={4}
        />

        <ThemedText style={styles.label}>Coordonnées GPS</ThemedText>
        <ThemedView style={styles.coordinatesContainer}>
          <TextInput
            style={[styles.input, styles.coordinateInput]}
            value={latitude}
            onChangeText={setLatitude}
            placeholder="Latitude"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
          <TextInput
            style={[styles.input, styles.coordinateInput]}
            value={longitude}
            onChangeText={setLongitude}
            placeholder="Longitude"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </ThemedView>

        <TouchableOpacity
          style={styles.cameraButton}
          onPress={() => setShowCamera(true)}
        >
          <ThemedText style={styles.cameraButtonText}>
            Prendre une photo de l&apos;obstacle
          </ThemedText>
        </TouchableOpacity>

        {capturedPhoto && (
          <View style={styles.photoPreview}>
            <Image source={{ uri: capturedPhoto }} style={styles.photoImage} />
            <ThemedText style={styles.photoText}>Photo prise !</ThemedText>
          </View>
        )}

        <TouchableOpacity style={styles.saveButton} onPress={saveObstacle}>
          <ThemedText style={styles.saveButtonText}>
            Enregistrer l&apos;obstacle
          </ThemedText>
        </TouchableOpacity>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 60,
  },
  header: {
    marginBottom: 30,
    position: "relative",
  },
  title: {
    textAlign: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  coordinatesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  coordinateInput: {
    flex: 1,
  },
  cameraButton: {
    backgroundColor: "#34C759",
    padding: 16,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  cameraButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  photoPreview: {
    marginTop: 16,
    alignItems: "center",
  },
  photoImage: {
    width: 150,
    height: 150,
    borderRadius: 8,
    marginBottom: 8,
  },
  photoText: {
    color: "#34C759",
    fontSize: 14,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    marginTop: 30,
    alignItems: "center",
  },
  saveButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  message: {
    textAlign: "center",
    marginBottom: 20,
    fontSize: 16,
  },
  button: {
    backgroundColor: "#007AFF",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraButtonContainer: {
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingBottom: 50,
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  captureButtonText: {
    fontSize: 30,
  },
  cancelButton: {
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  cancelButtonText: {
    color: "white",
    fontSize: 16,
  },
});
