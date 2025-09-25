import * as Location from "expo-location";
import { useEffect, useState } from "react";

interface MapType {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export function useLocation() {
  const [location, setLocation] = useState<MapType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function getCurrentLocation() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setError("Johny is not in the kitchen !");
        setLoading(false);
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      setLocation({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (err) {
      setError(`Erreur: ${err}`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getCurrentLocation();
  }, []);

  return { location, loading, error };
}
