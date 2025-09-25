import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
} from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { useColorScheme } from "@/hooks/use-color-scheme";

import { useLocation } from "@/hooks/use-location";

interface Contact {
  id: string;
  nom: string;
  prenom: string;
  telephone: string;
  createdAt: Date;
}

const CONTACTS_STORAGE_KEY = "@contacts";

export default function ExploreScreen() {
  const { location, loading, error } = useLocation();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [telephone, setTelephone] = useState("");
  const colorScheme = useColorScheme();

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const storedContacts = await AsyncStorage.getItem(CONTACTS_STORAGE_KEY);
      if (storedContacts) {
        const parsed = JSON.parse(storedContacts);
        const contactsWithDates = parsed.map((contact: any) => ({
          ...contact,
          createdAt: new Date(contact.createdAt),
        }));
        setContacts(contactsWithDates);
      }
    } catch (error) {
      console.error("Erreur lors du chargement des contacts:", error);
    }
  };

  const saveContact = async () => {
    if (!nom.trim() || !prenom.trim() || !telephone.trim()) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs");
      return;
    }

    try {
      const newContact: Contact = {
        id: Date.now().toString(),
        nom: nom.trim(),
        prenom: prenom.trim(),
        telephone: telephone.trim(),
        createdAt: new Date(),
      };

      const updatedContacts = [newContact, ...contacts];
      setContacts(updatedContacts);
      await AsyncStorage.setItem(
        CONTACTS_STORAGE_KEY,
        JSON.stringify(updatedContacts)
      );

      setNom("");
      setPrenom("");
      setTelephone("");
      setShowAddModal(false);

      Alert.alert("Succès", "Contact ajouté avec succès");
    } catch (error) {
      Alert.alert(
        "Erreur",
        "Impossible de sauvegarder le contact" + `${error}`
      );
    }
  };

  const deleteContact = async (id: string) => {
    Alert.alert(
      "Supprimer le contact",
      "Êtes-vous sûr de vouloir supprimer ce contact ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          style: "destructive",
          onPress: async () => {
            const updatedContacts = contacts.filter(
              (contact) => contact.id !== id
            );
            setContacts(updatedContacts);
            await AsyncStorage.setItem(
              CONTACTS_STORAGE_KEY,
              JSON.stringify(updatedContacts)
            );
          },
        },
      ]
    );
  };

  const callContact = (telephone: string) => {
    Linking.openURL(`tel:${telephone}`);
  };

  const openInMaps = () => {
    if (location) {
      const url = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
      Linking.openURL(url);
    }
  };

  if (loading) {
    return (
      <ThemedView style={styles.titleContainer}>
        <ActivityIndicator size="large" />
        <ThemedText type="title">Où te cache tu ?!</ThemedText>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">❌{error}</ThemedText>
      </ThemedView>
    );
  }

  const renderContact = ({ item }: { item: Contact }) => (
    <ThemedView
      style={[
        styles.contactCard,
        colorScheme === "dark" && styles.darkModeCard,
      ]}
    >
      <ThemedView
        style={[styles.contactInfo, { backgroundColor: "transparent" }]}
      >
        <ThemedText style={styles.contactName}>
          {item.prenom} {item.nom}
        </ThemedText>
        <ThemedText style={styles.contactPhone}>{item.telephone}</ThemedText>
      </ThemedView>
      <ThemedView
        style={[styles.contactActions, { backgroundColor: "transparent" }]}
      >
        <TouchableOpacity
          style={styles.callButton}
          onPress={() => callContact(item.telephone)}
        >
          <ThemedText style={styles.callButtonText}>Appeler</ThemedText>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteContactButton}
          onPress={() => deleteContact(item.id)}
        >
          <ThemedText style={styles.deleteContactText}>🗑️</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ThemedView>
  );

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={styles.section}>
          <ThemedText type="title" style={styles.sectionTitle}>
            Ma Position
          </ThemedText>

          {location ? (
            <ThemedView
              style={[
                styles.locationCard,
                colorScheme === "dark" && styles.darkModeCard,
              ]}
            >
              <ThemedText type="subtitle" style={styles.cardTitle}>
                Position trouvée !
              </ThemedText>

              <ThemedView
                style={[
                  styles.coordinatesContainer,
                  { backgroundColor: "transparent" },
                ]}
              >
                <ThemedText style={styles.label}>Latitude:</ThemedText>
                <ThemedText style={styles.coordinate}>
                  {location.latitude.toFixed(6)}
                </ThemedText>
              </ThemedView>

              <ThemedView
                style={[
                  styles.coordinatesContainer,
                  { backgroundColor: "transparent" },
                ]}
              >
                <ThemedText style={styles.label}>Longitude:</ThemedText>
                <ThemedText style={styles.coordinate}>
                  {location.longitude.toFixed(6)}
                </ThemedText>
              </ThemedView>

              <TouchableOpacity style={styles.mapButton} onPress={openInMaps}>
                <ThemedText style={styles.buttonText}>
                  Ouvrir dans Google Maps
                </ThemedText>
              </TouchableOpacity>
            </ThemedView>
          ) : (
            <ThemedView
              style={[
                styles.noLocationCard,
                colorScheme === "dark" && styles.darkModeCard,
              ]}
            >
              <ThemedText>Aucune position disponible</ThemedText>
            </ThemedView>
          )}
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedView style={styles.sectionHeader}>
            <ThemedText type="title" style={styles.sectionTitle}>
              Contacts utiles
            </ThemedText>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => setShowAddModal(true)}
            >
              <ThemedText style={styles.addButtonText}>+</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          {contacts.length === 0 ? (
            <ThemedView
              style={[
                styles.noContactsCard,
                colorScheme === "dark" && styles.darkModeCard,
              ]}
            >
              <ThemedText style={styles.noContactsText}>
                Aucun contact enregistré
              </ThemedText>
            </ThemedView>
          ) : (
            <FlatList
              data={contacts}
              renderItem={renderContact}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
            />
          )}
        </ThemedView>
      </ScrollView>

      <Modal
        visible={showAddModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <ThemedView style={styles.modalContainer}>
          <ThemedView style={styles.modalHeader}>
            <ThemedText type="title">Nouveau contact</ThemedText>
            <TouchableOpacity
              style={styles.closeModalButton}
              onPress={() => setShowAddModal(false)}
            >
              <ThemedText style={styles.closeModalText}>✕</ThemedText>
            </TouchableOpacity>
          </ThemedView>

          <ThemedView style={styles.modalContent}>
            <ThemedText style={styles.modalLabel}>Nom *</ThemedText>
            <TextInput
              style={styles.modalInput}
              value={nom}
              onChangeText={setNom}
              placeholder="Nom de famille"
              placeholderTextColor="#999"
            />

            <ThemedText style={styles.modalLabel}>Prénom *</ThemedText>
            <TextInput
              style={styles.modalInput}
              value={prenom}
              onChangeText={setPrenom}
              placeholder="Prénom"
              placeholderTextColor="#999"
            />

            <ThemedText style={styles.modalLabel}>Téléphone *</ThemedText>
            <TextInput
              style={styles.modalInput}
              value={telephone}
              onChangeText={setTelephone}
              placeholder="06 12 34 56 78"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />

            <TouchableOpacity
              style={styles.saveContactButton}
              onPress={saveContact}
            >
              <ThemedText style={styles.saveContactButtonText}>
                Enregistrer le contact
              </ThemedText>
            </TouchableOpacity>
          </ThemedView>
        </ThemedView>
      </Modal>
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
    paddingTop: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    textAlign: "center",
    marginBottom: 20,
    fontSize: 20,
    fontWeight: "bold",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF",
    justifyContent: "center",
    alignItems: "center",
  },
  addButtonText: {
    color: "white",
    fontSize: 24,
    fontWeight: "300",
  },
  locationCard: {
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
  noLocationCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  noContactsCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  noContactsText: {
    fontSize: 16,
    opacity: 0.6,
  },
  cardTitle: {
    marginBottom: 20,
    textAlign: "center",
    color: "#000",
  },
  coordinatesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  label: {
    fontWeight: "600",
    fontSize: 16,
    color: "#000",
  },
  coordinate: {
    fontSize: 16,
    fontFamily: "monospace",
    color: "#000",
  },
  mapButton: {
    backgroundColor: "#4CAF50",
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  contactCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: "#000",
  },
  contactPhone: {
    fontSize: 14,
    color: "#555",
  },
  contactActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  callButton: {
    backgroundColor: "#34C759",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  callButtonText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteContactButton: {
    backgroundColor: "#FF3B30",
    width: 32,
    height: 32,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  deleteContactText: {
    fontSize: 14,
    color: "white",
  },
  titleContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  // Modal styles
  modalContainer: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 30,
    position: "relative",
  },
  closeModalButton: {
    position: "absolute",
    right: 0,
    padding: 8,
  },
  closeModalText: {
    fontSize: 24,
    fontWeight: "300",
  },
  modalContent: {
    flex: 1,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#f9f9f9",
  },
  saveContactButton: {
    backgroundColor: "#007AFF",
    padding: 16,
    borderRadius: 8,
    marginTop: 30,
    alignItems: "center",
  },
  saveContactButtonText: {
    color: "white",
    fontSize: 18,
    fontWeight: "600",
  },
  darkModeCard: {
    backgroundColor: "#f8f9fa",
  },
});
