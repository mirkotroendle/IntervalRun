import { useState, useEffect, useRef, useCallback } from 'react';
import * as Location from 'expo-location';
import { GpsPoint, haversineDistance, calcSpeedKmh } from '../utils/speedCalc';

interface UseGPSResult {
  currentSpeed: number; // km/h
  gpsAvailable: boolean;
  permissionDenied: boolean;
  allPoints: GpsPoint[];
  startTracking: () => Promise<void>;
  stopTracking: () => void;
  pauseTracking: () => void;
  resumeTracking: () => void;
  isPaused: boolean;
}

export function useGPS(): UseGPSResult {
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [gpsAvailable, setGpsAvailable] = useState(true);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const subscriptionRef = useRef<Location.LocationSubscription | null>(null);
  const lastPointRef = useRef<GpsPoint | null>(null);
  const allPointsRef = useRef<GpsPoint[]>([]);
  const isPausedRef = useRef(false);

  const startTracking = useCallback(async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionDenied(true);
        setGpsAvailable(false);
        return;
      }

      // Check if location services are enabled
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        setGpsAvailable(false);
        return;
      }

      allPointsRef.current = [];
      lastPointRef.current = null;
      setCurrentSpeed(0);

      const sub = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 30000,
          distanceInterval: 0,
        },
        (location) => {
          if (isPausedRef.current) return;

          const point: GpsPoint = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            timestamp: location.timestamp,
          };

          allPointsRef.current.push(point);

          if (lastPointRef.current) {
            const dist = haversineDistance(
              lastPointRef.current.latitude,
              lastPointRef.current.longitude,
              point.latitude,
              point.longitude
            );
            const timeDelta =
              (point.timestamp - lastPointRef.current.timestamp) / 1000;
            const speed = calcSpeedKmh(dist, timeDelta);
            // Filter out unrealistic speed spikes (> 60 km/h for jogging)
            if (speed < 60) {
              setCurrentSpeed(speed);
            }
          }

          lastPointRef.current = point;
        }
      );

      subscriptionRef.current = sub;
    } catch (error) {
      console.error('GPS error:', error);
      setGpsAvailable(false);
    }
  }, []);

  const stopTracking = useCallback(() => {
    if (subscriptionRef.current) {
      subscriptionRef.current.remove();
      subscriptionRef.current = null;
    }
  }, []);

  const pauseTracking = useCallback(() => {
    isPausedRef.current = true;
    setIsPaused(true);
  }, []);

  const resumeTracking = useCallback(() => {
    isPausedRef.current = false;
    setIsPaused(false);
    // Reset last point to avoid speed spike after resume
    lastPointRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
      }
    };
  }, []);

  return {
    currentSpeed,
    gpsAvailable,
    permissionDenied,
    allPoints: allPointsRef.current,
    startTracking,
    stopTracking,
    pauseTracking,
    resumeTracking,
    isPaused,
  };
}
