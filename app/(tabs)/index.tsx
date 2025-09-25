import { useRouter } from "expo-router";
import { ScrollView, StyleSheet, TouchableOpacity } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
      >
        <ThemedView style={styles.header}>
          <ThemedText type="title">Transport Exceptionnel</ThemedText>
          <ThemedText style={styles.subtitle}>
            Application de gestion d&apos;obstacles hors ligne
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.descriptionSection}>
          <ThemedText style={styles.description}>
            Cette application vous aide à naviguer dans des zones difficiles en
            mémorisant les obstacles rencontrés lors de vos trajets de transport
            exceptionnel.
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.featuresSection}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Fonctionnalités principales
          </ThemedText>

          <ThemedView
            style={[
              styles.featureCard,
              colorScheme === "dark" && styles.darkModeCard,
            ]}
          >
            <ThemedView
              style={[
                styles.featureContent,
                { backgroundColor: "transparent" },
              ]}
            >
              <ThemedText style={styles.featureTitle}>
                Gestion des obstacles
              </ThemedText>
              <ThemedText style={styles.featureText}>
                Enregistrez tous les obstacles : feux tricolores, routes
                coupées, voies ferrées...
              </ThemedText>
            </ThemedView>
          </ThemedView>

          <ThemedView
            style={[
              styles.featureCard,
              colorScheme === "dark" && styles.darkModeCard,
            ]}
          >
            <ThemedView
              style={[
                styles.featureContent,
                { backgroundColor: "transparent" },
              ]}
            >
              <ThemedText style={styles.featureTitle}>
                Photos et géolocalisation
              </ThemedText>
              <ThemedText style={styles.featureText}>
                Prenez des photos des obstacles avec capture automatique des
                coordonnées GPS
              </ThemedText>
            </ThemedView>
          </ThemedView>

          <ThemedView
            style={[
              styles.featureCard,
              colorScheme === "dark" && styles.darkModeCard,
            ]}
          >
            <ThemedView
              style={[
                styles.featureContent,
                { backgroundColor: "transparent" },
              ]}
            >
              <ThemedText style={styles.featureTitle}>
                Mode hors ligne
              </ThemedText>
              <ThemedText style={styles.featureText}>
                Toutes vos données sont stockées localement, idéal pour les
                zones blanches
              </ThemedText>
            </ThemedView>
          </ThemedView>

          <ThemedView
            style={[
              styles.featureCard,
              colorScheme === "dark" && styles.darkModeCard,
            ]}
          >
            <ThemedView
              style={[
                styles.featureContent,
                { backgroundColor: "transparent" },
              ]}
            >
              <ThemedText style={styles.featureTitle}>
                Accès rapide aux cartes
              </ThemedText>
              <ThemedText style={styles.featureText}>
                Ouvrez directement Google Maps avec les coordonnées de chaque
                obstacle
              </ThemedText>
            </ThemedView>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.actionSection}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push("/(tabs)/obstacle")}
          >
            <ThemedText style={styles.primaryButtonText}>
              Voir mes obstacles
            </ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push("/add-obstacle")}
          >
            <ThemedText style={styles.secondaryButtonText}>
              Ajouter un obstacle
            </ThemedText>
          </TouchableOpacity>
        </ThemedView>

        <ThemedView style={styles.infoSection}>
          <ThemedText style={styles.infoText}>
            Astuce : Utilisez l&apos;onglet &quot;Explore&quot; pour accéder aux
            contacts utiles et voir votre position actuelle.
          </ThemedText>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 30,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    opacity: 0.7,
  },
  descriptionSection: {
    marginBottom: 30,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    opacity: 0.8,
  },
  featuresSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  featureCard: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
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
  featureIcon: {
    fontSize: 24,
    marginRight: 16,
    textAlign: "center",
    width: 32,
    alignSelf: "center",
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#000",
  },
  featureText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#555",
  },
  actionSection: {
    marginBottom: 30,
    gap: 12,
  },
  primaryButton: {
    backgroundColor: "#007AFF",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    backgroundColor: "transparent",
    borderWidth: 2,
    borderColor: "#007AFF",
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryButtonText: {
    color: "#007AFF",
    fontSize: 16,
    fontWeight: "600",
  },
  infoSection: {
    backgroundColor: "rgba(52, 199, 89, 0.1)",
    borderRadius: 12,
    padding: 16,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    opacity: 0.8,
  },
  darkModeCard: {
    backgroundColor: "#f8f9fa",
  },
});
