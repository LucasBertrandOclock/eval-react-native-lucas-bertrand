import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, FlatList, Image, Linking, StyleSheet, TouchableOpacity } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useColorScheme } from "@/hooks/use-color-scheme";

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

export default function ObstacleScreen() {
  const [obstacles, setObstacles] = useState<Obstacle[]>([]);
  const router = useRouter();
  const colorScheme = useColorScheme();

  useEffect(() => {
    loadObstacles();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadObstacles();
    }, [])
  );

  const loadObstacles = async () => {
    try {
      const storedObstacles = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedObstacles) {
        const parsed = JSON.parse(storedObstacles);
        const obstaclesWithDates = parsed.map((obstacle: any) => ({
          ...obstacle,
          createdAt: new Date(obstacle.createdAt),
        }));
        obstaclesWithDates.sort((a: Obstacle, b: Obstacle) =>
          b.createdAt.getTime() - a.createdAt.getTime()
        );
        setObstacles(obstaclesWithDates);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des obstacles:", error);
    }
  };

  const deleteObstacle = async (id: string) => {
    Alert.alert(
      "Supprimer l'obstacle",
      "Êtes-vous sûr de vouloir supprimer cet obstacle ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            const updatedObstacles = obstacles.filter(obstacle => obstacle.id !== id);
            setObstacles(updatedObstacles);
            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedObstacles));
          },
        },
      ]
    );
  };

  const openInMaps = (coordinates: { latitude: number; longitude: number }) => {
    const url = `https://www.google.com/maps?q=${coordinates.latitude},${coordinates.longitude}`;
    Linking.openURL(url);
  };

  const renderObstacle = ({ item }: { item: Obstacle }) => (
    <ThemedView style={[
      styles.obstacleCard,
      colorScheme === 'dark' && styles.darkModeCard
    ]}>
      <ThemedView style={[styles.cardContent, { backgroundColor: 'transparent' }]}>
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} style={styles.obstacleImage} />
        ) : (
          <ThemedView style={styles.placeholderImage}>
            <ThemedText style={styles.placeholderText}>📷</ThemedText>
          </ThemedView>
        )}

        <ThemedView style={[styles.obstacleInfo, { backgroundColor: 'transparent' }]}>
          <ThemedView style={[styles.obstacleHeader, { backgroundColor: 'transparent' }]}>
            <ThemedText type="subtitle" style={styles.obstacleTitle}>
              {item.title}
            </ThemedText>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => deleteObstacle(item.id)}
            >
              <ThemedText style={styles.deleteButtonText}>🗑️</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ThemedText style={styles.obstacleDescription}>
            {item.description}
          </ThemedText>

          <ThemedText style={styles.date}>
            📅 {item.createdAt.toLocaleString("fr-FR")}
          </ThemedText>

          {item.coordinates && (
            <ThemedView style={[styles.locationContainer, { backgroundColor: 'transparent' }]}>
              <ThemedText style={styles.coordinates}>
                📍 {item.coordinates.latitude.toFixed(4)}, {item.coordinates.longitude.toFixed(4)}
              </ThemedText>
              <TouchableOpacity
                style={styles.mapsButton}
                onPress={() => openInMaps(item.coordinates!)}
              >
                <ThemedText style={styles.mapsButtonText}>Maps</ThemedText>
              </TouchableOpacity>
            </ThemedView>
          )}
        </ThemedView>
      </ThemedView>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="title">Obstacles récents</ThemedText>
      </ThemedView>

      {obstacles.length === 0 ? (
        <ThemedView style={styles.emptyContainer}>
          <ThemedText style={styles.emptyText}>
            Aucun obstacle enregistré
          </ThemedText>
        </ThemedView>
      ) : (
        <FlatList
          data={obstacles}
          renderItem={renderObstacle}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          style={styles.list}
        />
      )}

      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => router.push('/add-obstacle')}
      >
        <ThemedText style={styles.floatingButtonText}>+</ThemedText>
      </TouchableOpacity>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 0,
  },
  header: {
    marginBottom: 16,
    alignItems: "center",
    paddingTop: 10,
  },
  floatingButton: {
    position: "absolute",
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingButtonText: {
    color: "white",
    fontSize: 28,
    fontWeight: "300",
    lineHeight: 32,
  },
  list: {
    flex: 1,
  },
  obstacleCard: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  darkModeCard: {
    backgroundColor: "#f8f9fa",
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "stretch",
    minHeight: 120,
  },
  obstacleImage: {
    width: "30%",
    height: "100%",
    borderRadius: 8,
    marginRight: 12,
  },
  placeholderImage: {
    width: "30%",
    height: "100%",
    borderRadius: 8,
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  placeholderText: {
    fontSize: 24,
    opacity: 0.5,
    color: "#666",
  },
  obstacleInfo: {
    flex: 1,
    justifyContent: "space-between",
  },
  obstacleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  obstacleTitle: {
    flex: 1,
    marginRight: 8,
    color: "#000",
    fontSize: 16,
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: 14,
    color: 'white',
  },
  obstacleDescription: {
    fontSize: 13,
    color: "#555",
    marginBottom: 8,
    lineHeight: 18,
  },
  date: {
    fontSize: 12,
    opacity: 0.6,
    color: "#666",
    marginBottom: 8,
  },
  locationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  coordinates: {
    fontSize: 11,
    color: "#666",
    fontFamily: "monospace",
    flex: 1,
  },
  mapsButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 8,
  },
  mapsButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.6,
    textAlign: "center",
  },
});
