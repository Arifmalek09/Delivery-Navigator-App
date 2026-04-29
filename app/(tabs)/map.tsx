import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Keyboard,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomSheet, { BottomSheetView } from '@gorhom/bottom-sheet';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';

export default function MapScreen() {
  const GOOGLE_KEY = "AIzaSyBYNFM8AMeqTUV5DopNxq1tCJu7r8FSnX8"
  const mapRef = useRef<MapView>(null);
  const bottomSheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['45%', '85%'], []);

  const [userLocation, setUserLocation] = useState<any>(null);
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [destination, setDestination] = useState<any>(null);
  const [selectedBuilding, setSelectedBuilding] = useState<any>(null);
  const [feedbackList, setFeedbackList] = useState<any[]>([]);
  const [routeInfo, setRouteInfo] = useState<any>(null);
  const [searchText, setSearchText] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [noResults, setNoResults] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [buildingLoading, setBuildingLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [navigationStarted, setNavigationStarted] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [showRecommendationAlert, setShowRecommendationAlert] = useState(false);

  const debounceRef = useRef<any>(null);
  const searchSheetRef = useRef<BottomSheet>(null);
  const searchSnapPoints = useMemo(() => ['60%', '90%'], []);

  /* ---------------- GET USER LOCATION ---------------- */



  const openSheet = () => {
    bottomSheetRef.current?.expand();
  };

  /* ---------------- ANIMATION ---------------- */




  /* ---------------- DEBOUNCE SEARCH ---------------- */

  const handleSearchChange = (text: string) => {
    setSearchText(text);
    setNoResults(false);

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      if (text.trim().length > 2) {
        searchLocation(text);
      }
    }, 500);
  };


  const sessionToken = useRef(Math.random().toString(36).substring(7));

  const searchLocation = async (query: string) => {
    if (!query.trim()) return;
    try {
      setSearching(true);
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${query}&key=${GOOGLE_KEY}&sessiontoken=${sessionToken.current}`
      );
      const data = await response.json();
      console.log(data); // debug: check predictions array
      setSearchResults(data.predictions);
      setNoResults(data.predictions.length === 0);
      setSearchOpen(true);
    } catch (err) {
      console.log(err);
    } finally {
      setSearching(false);
    }
  };

  const classifyBuilding = (place: any) => {
    const types = place.types || [];
    const components = place.address_components || [];
    const name = place.name?.toLowerCase() || "";
    const summary = place.editorial_summary?.overview?.toLowerCase() || "";
    const reviews = (place.reviews || []).map((r: any) => r.text.toLowerCase());

    const fullText = (
      (place.name || "") +
      (place.formatted_address || "") +
      (place.vicinity || "")
    ).toLowerCase();

    let complexityScore = 0;

    if (
      types.includes("natural_feature") ||
      fullText.includes("canal") ||
      fullText.includes("river") ||
      fullText.includes("park") ||
      fullText.includes("basin")
    ) {
      return { category: "natural", isComplex: false, complexityScore: 0 };
    }

    if (types.includes("university") || name.includes("university")) {
      return { category: "campus", isComplex: true, complexityScore: 5 };
    }

    if (types.includes("hospital") || types.includes("health")) {
      return { category: "medical", isComplex: true, complexityScore: 5 };
    }
    if (
      fullText.includes("peabody") ||
      fullText.includes("housing association") ||
      fullText.includes("housing trust") ||
      fullText.includes("l&q") ||
      fullText.includes("clarion")
    ) {
      return { category: "estate", isComplex: true, complexityScore: 5 };
    }

    if (
      fullText.includes("st george") ||
      fullText.includes("berkeley") ||
      fullText.includes("chelsea creek") ||
      fullText.includes("london dock") ||
      fullText.includes("grand union") ||
      fullText.includes("oval village")
    ) {
      return { category: "apartment", isComplex: true, complexityScore: 5 };
    }

    if (types.includes("lodging")) {
      return { category: "hotel", isComplex: true, complexityScore: 4 };
    }
    if (
      name.includes("apartment") ||
      name.includes("flat") ||
      summary.includes("apartment") ||
      reviews.some(r => r.includes("apartment") || r.includes("flat"))
    ) {
      return { category: "apartment", isComplex: true, complexityScore: 4 };
    }
    if (
      name.includes("estate") ||
      fullText.includes("estate") ||
      fullText.includes("court") ||
      fullText.includes("gardens") ||
      fullText.includes("close")
    ) {
      return { category: "estate", isComplex: true, complexityScore: 4 };
    }

    if (
      name.includes("business") ||
      name.includes("office") ||
      name.includes("centre") ||
      types.includes("establishment")
    ) {
      complexityScore += 2;
    }

    components.forEach((c: any) => {
      if (c.types.includes("premise")) complexityScore += 2;
      if (c.types.includes("subpremise")) complexityScore += 3;
      if (c.long_name.includes("-")) complexityScore += 2;
    });

    if (complexityScore >= 4) {
      return { category: "multi_unit", isComplex: true, complexityScore };
    }

    const isHouse =
      types.includes("street_address") &&
      !types.includes("establishment") &&
      !types.includes("lodging");

    if (isHouse) {
      return { category: "house", isComplex: false, complexityScore: 1 };
    }


    return { category: "unknown", isComplex: false, complexityScore: 1 };
  };

  /* ---------------- SELECT LOCATION ---------------- */

  const selectLocation = async (place: any) => {
    setShowRecommendationAlert(false);
    try {
      Keyboard.dismiss();

      // ✅ CLOSE DROPDOWN

      setSearchResults([]);
      setSearchText(place.description);

      const token = await AsyncStorage.getItem("token");

      const detailsRes = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&key=${GOOGLE_KEY}`
      );

      const detailsData = await detailsRes.json();
      const placeDetails = detailsData.result;
      console.log(placeDetails, "place")
      const analysis = classifyBuilding(placeDetails);
      console.log("🏢 ANALYSIS:", analysis);

      const lat = placeDetails.geometry.location.lat;
      const lng = placeDetails.geometry.location.lng;

      setDestination({
        latitude: lat,
        longitude: lng,
      });
      setPreviewMode(true);       // 👈 show preview
      setNavigationStarted(false);


      // ✅ MOVE MAP TO LOCATION (IMPORTANT)
      mapRef.current?.animateToRegion({
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });

      // ✅ Send to backend
      const res = await fetch(
        "https://delivery-navigator.vercel.app/api/map/building",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            placeId: placeDetails.place_id,
            name: placeDetails.name,
            address: placeDetails.formatted_address,
            latitude: lat,
            longitude: lng,
            category: analysis.category,
            isComplex: analysis.isComplex,
            complexityScore: analysis.complexityScore,
            needsRecommendation: analysis.isComplex
          }),
        }
      );

      const data = await res.json();

      setSelectedBuilding(data.building);
      setFeedbackList(data.recommendations);
      setShowRecommendationAlert(data.building.needsRecommendation);

      openSheet();
    } catch (err) {
      console.log(err);
    }
  };


  /* ---------------- ADD FEEDBACK ---------------- */

  /* ---------------- FETCH FEEDBACK LIST ---------------- */


  /* ---------------- ADD FEEDBACK ---------------- */
  const handleAddFeedback = async () => {
    if (!newComment.trim() || !selectedCategory) return;

    try {
      const token = await AsyncStorage.getItem('token');

      await fetch('https://delivery-navigator.vercel.app/api/map/recommendation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          buildingId: selectedBuilding._id,
          comment: newComment,
          category: selectedCategory,
        }),
      });

      setNewComment('');
      setSelectedCategory(null);
      setModalVisible(false);

      // Fetch building again to get updated recommendations
      const res = await fetch('https://delivery-navigator.vercel.app/api/map/building', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          placeId: selectedBuilding.placeId,
          name: selectedBuilding.name,
          address: selectedBuilding.address,
          latitude: selectedBuilding.latitude,
          longitude: selectedBuilding.longitude,
        }),
      });

      const data = await res.json();
      setFeedbackList(data.recommendations || []);
      openSheet();

    } catch (err) {
      console.log(err);
    }
  };




  /* ---------------- MAP PRESS ---------------- */



  const handlePoiClick = async (event: any) => {
    setShowRecommendationAlert(false);
    try {
      // =============================
      // 1. SAFE LOGGING (NO CRASH)
      // =============================
      console.log("👉 POI CLICK EVENT (SAFE):", {
        placeId: event?.nativeEvent?.placeId,
        name: event?.nativeEvent?.name,
      });

      const placeId = event?.nativeEvent?.placeId;
      const name = event?.nativeEvent?.name;

      if (!placeId) {
        console.log("❌ No placeId (Android issue)");
        return;
      }

      // =============================
      // 2. TOKEN
      // =============================
      const token = await AsyncStorage.getItem("token");
      console.log("🔑 Token:", token ? "✅ Exists" : "❌ Missing");

      // =============================
      // 3. GOOGLE API
      // =============================
      const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&key=${GOOGLE_KEY}`;
      console.log("🌐 Fetching:", url);

      const detailsRes = await fetch(url);
      console.log("📡 Status:", detailsRes.status);

      if (!detailsRes.ok) {
        throw new Error("Google API failed");
      }

      const detailsData = await detailsRes.json();
      console.log("📦 Google Data:", detailsData);

      const placeDetails = detailsData?.result;

      if (
        !placeDetails ||
        !placeDetails.geometry ||
        !placeDetails.geometry.location
      ) {
        console.log("❌ Invalid place data");
        return;
      }

      const location = placeDetails.geometry.location;

      // =============================
      // 4. UI LOADING
      // =============================
      setBuildingLoading(true);
      setSelectedBuilding(null); // ✅ prevents invalid marker render
      setFeedbackList([]);
      openSheet();
      const analysis = classifyBuilding(placeDetails);

      // =============================
      // 5. BACKEND CALL
      // =============================
      const payload = {
        placeId: placeDetails.place_id,
        name: placeDetails.name,
        address: placeDetails.formatted_address,
        latitude: location.lat,
        longitude: location.lng,
        category: analysis.category,
        isComplex: analysis.isComplex,
        complexityScore: analysis.complexityScore,
        needsRecommendation: analysis.isComplex
      };

      console.log("📤 Payload:", payload);

      const response = await fetch(
        "https://delivery-navigator.vercel.app/api/map/building",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      console.log("📡 Backend Status:", response.status);

      if (!response.ok) {
        throw new Error("Backend failed");
      }

      const result = await response.json();
      console.log("📦 Backend Data:", result);

      // =============================
      // 6. SAFE UI UPDATE
      // =============================
      const safeBuilding = result?.building || {
        name: placeDetails.name || "Unknown",
        address: placeDetails.formatted_address || "No address",
        latitude: location.lat,
        longitude: location.lng,
      };

      setSelectedBuilding({
        ...safeBuilding,
        latitude: Number(safeBuilding.latitude),
        longitude: Number(safeBuilding.longitude),
      });
      setFeedbackList(result?.recommendations || []);
      setBuildingLoading(false);

      console.log("✅ SUCCESS FLOW DONE");

    } catch (error) {
      console.log("🔥 POI ERROR:", error);
      setBuildingLoading(false);
    }
  };

  useEffect(() => {
    let subscription: any;

    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 2000,
          distanceInterval: 5,
        },
        (location) => {
          setUserLocation(location.coords);
          if (destination) {
            const distanceMeters = getDistanceInMeters(
              location.coords.latitude,
              location.coords.longitude,
              destination.latitude,
              destination.longitude
            );

            const distanceYards = distanceMeters * 1.09361;

            console.log("📏 Distance:", {
              meters: distanceMeters,
              yards: distanceYards,
            });

            if (distanceYards < 33) {
              console.log("Arrived at destination");

              setDestination(null);
              setRouteInfo(null);
              bottomSheetRef.current?.close();
            }
          }
          setLoadingLocation(false);

          // 🔥 LIVE NAVIGATION CAMERA
          if (destination && navigationStarted) {
            mapRef.current?.animateCamera({
              center: {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
              },

              pitch: 0,
              heading: location.coords.heading || 0,
              zoom: 18,
            });
          }
        }
      );
    })();

    return () => {
      if (subscription) subscription.remove();
    };
  }, []);

  useEffect(() => {
    if (destination && userLocation && navigationStarted) {
      mapRef.current?.animateCamera({
        center: {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
        },
        pitch: 0,
        heading: userLocation.heading || 0,
        zoom: 18,
      });
    }
  }, [destination, navigationStarted]);

  const getDistanceInMeters = (lat1: any, lon1: any, lat2: any, lon2: any) => {
    const R = 6371000; // meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const resetNavigation = () => {
    setDestination(null);
    setRouteInfo(null);
    setSelectedBuilding(null);
    setFeedbackList([]);
    setBuildingLoading(false);
    setPreviewMode(false);
    setNavigationStarted(false);
    setShowRecommendationAlert(false);

    bottomSheetRef.current?.close();

    // Recenter map to user
    if (userLocation) {
      mapRef.current?.animateToRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };



  if (loadingLocation) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Getting your location...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* SEARCH BAR */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6B7280" />

        <TextInput
          placeholder="Search building or address..."
          value={searchText}
          onChangeText={handleSearchChange}
          style={styles.searchInput}
        />

        {searching ? (
          <ActivityIndicator size="small" color="#4F46E5" />
        ) : searchText.length > 0 ? (
          <TouchableOpacity
            onPress={() => {
              setSearchText('');
              setSearchResults([]);
              setNoResults(false);

            }}
          >
            <Ionicons name="close-circle" size={22} color="#9CA3AF" />
          </TouchableOpacity>
        ) : null}
      </View>

      {searchOpen && (
        <SafeAreaView style={styles.searchOverlay}>

          {/* HEADER */}
          <View style={styles.searchHeader}>
            <TouchableOpacity
              onPress={() => setSearchOpen(false)}
              style={styles.backButton}
            >
              <Ionicons name="arrow-back" size={22} color="#111827" />
            </TouchableOpacity>

            <View style={styles.searchInputWrapper}>
              <Ionicons name="search" size={18} color="#9CA3AF" />
              <TextInput
                value={searchText}
                onChangeText={handleSearchChange}
                placeholder="Search building or address..."
                placeholderTextColor="#9CA3AF"
                style={styles.searchOverlayInput}
                autoFocus
              />
            </View>
          </View>

          {/* RESULTS */}
          <FlatList
            data={searchResults}
            keyExtractor={(item) => item.place_id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.searchItem}
                onPress={() => {
                  selectLocation(item);
                  setSearchOpen(false);
                }}
              >
                <Text style={{ fontSize: 15, color: '#111827' }}>
                  {item.description}
                </Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView >
      )}

      {showRecommendationAlert && (
        <View style={styles.alertBox}>
          <Text style={styles.alertText}>
            ⚠️ This location needs navigation info
          </Text>

          <TouchableOpacity
            style={styles.alertButton}
            onPress={() => setModalVisible(true)}
          >
            <Text style={{ color: "white", fontWeight: "600" }}>
              Add Info
            </Text>
          </TouchableOpacity>
        </View>
      )}


      {/* MAP */}
      <MapView
        showsCompass={false}
        showsMyLocationButton={false}
        showsTraffic
        showsBuildings
        pitchEnabled
        rotateEnabled
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        initialRegion={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        showsUserLocation
        // followsUserLocation
        onPoiClick={handlePoiClick}
      >
        {selectedBuilding?.latitude && selectedBuilding?.longitude && (
          <Marker
            coordinate={{
              latitude: Number(selectedBuilding.latitude),
              longitude: Number(selectedBuilding.longitude),
            }}
            title={selectedBuilding.name}
            description={selectedBuilding.address}
            pinColor="#2563EB"
            onPress={openSheet}
          />
        )}

        {/* 🔥 ROUTE LINE */}
        {destination && (
          <MapViewDirections
            origin={userLocation}
            destination={destination}
            apikey={GOOGLE_KEY}
            strokeWidth={5}
            strokeColor="#2563EB"
            mode="DRIVING"
            onReady={(result) => {
              setRouteInfo({
                distance: result.distance,
                duration: result.duration,
              });
            }}
          />
        )}
      </MapView>

      <View style={styles.mapControls}>

        {/* 🎯 Recenter Button */}
        <TouchableOpacity
          style={styles.mapButton}
          activeOpacity={0.7}
          onPress={() => {
            if (userLocation) {
              mapRef.current?.animateCamera({
                center: {
                  latitude: userLocation.latitude,
                  longitude: userLocation.longitude,
                },
                zoom: 16,
              });
            }
          }}
        >
          <Ionicons name="locate" size={20} color="#111827" />
        </TouchableOpacity>

        {/* 🧭 Compass Reset Button */}
        <TouchableOpacity
          style={styles.mapButton}
          activeOpacity={0.7}
          onPress={() => {
            mapRef.current?.animateCamera({
              heading: 0,
              pitch: navigationStarted ? 60 : 0,
            });
          }}
        >
          <Ionicons name="compass" size={20} color="#111827" />
        </TouchableOpacity>

      </View>

      {selectedBuilding && (
        <TouchableOpacity
          style={styles.floatingButton}
          onPress={openSheet}
        >
          <Ionicons name="chatbubble-ellipses" size={22} color="white" />
        </TouchableOpacity>
      )}

      {destination && (
        <TouchableOpacity
          style={styles.resetButton}
          onPress={resetNavigation}
        >
          <Ionicons name="close" size={22} color="white" />
        </TouchableOpacity>
      )}



      {routeInfo && (
        <View style={styles.routeCard}>
          <Text style={styles.routeTime}>
            {Math.round(routeInfo.duration)} min
          </Text>
          <Text style={styles.routeDistance}>
            {routeInfo.distance < 1
              ? `${Math.round(routeInfo.distance * 1000 * 1.09361)} yards`
              : `${(routeInfo.distance * 0.621371).toFixed(1)} miles`}
          </Text>
        </View>
      )}






      {/* BOTTOM SHEET */}
      <BottomSheet
        ref={bottomSheetRef}
        index={-1}
        snapPoints={snapPoints}
        onChange={(index) => {
          setSheetOpen(index !== -1);

          if (index === -1) {
            // 🔥 Sheet closed
            setShowRecommendationAlert(false);
            setSelectedBuilding(null);
          }
        }}
        enablePanDownToClose
      >
        <BottomSheetView style={styles.sheetContent}>
          {selectedBuilding && (
            <>
              <Text style={styles.title}>{selectedBuilding.name}</Text>
              <Text style={styles.subtitle}>{selectedBuilding.address}</Text>

              {buildingLoading ? (
                <View style={{ paddingVertical: 40, alignItems: 'center' }}>
                  <ActivityIndicator size="large" color="#2563EB" />
                  <Text style={{ marginTop: 10, color: '#6B7280' }}>
                    Loading recommendations...
                  </Text>
                </View>
              ) : (
                <>
                  <FlatList
                    data={feedbackList}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                      <View style={styles.feedbackCard}>
                        <Text style={styles.tag}>
                          {item.category?.toUpperCase()}
                        </Text>
                        <Text style={{ marginTop: 4 }}>{item.comment}</Text>
                        <Text style={styles.user}>
                          — {item.driver?.firstName} {item.driver?.lastName}
                        </Text>
                      </View>
                    )}
                  />

                  {destination && (
                    <TouchableOpacity
                      style={styles.startNavButton}
                      onPress={() => {
                        setNavigationStarted(true);
                        bottomSheetRef.current?.close();
                      }}
                    >
                      <Text style={styles.startNavText}>
                        {navigationStarted ? "Navigating..." : "Start Navigation"}
                      </Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setModalVisible(true)}
                  >
                    <Ionicons name="add" size={18} color="white" />
                    <Text style={styles.addText}>Add Recommendation</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </BottomSheetView>
      </BottomSheet>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Add Driver Feedback</Text>

            {/* ---------- CATEGORY BUTTONS ---------- */}
            <View style={styles.categoryContainer}>
              {["entrance", "parking", "access"].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    selectedCategory === cat && styles.categoryButtonActive,
                  ]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === cat && styles.categoryTextActive,
                    ]}
                  >
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* ---------- FEEDBACK INPUT ---------- */}
            <TextInput
              placeholder="Write your feedback..."
              value={newComment}
              onChangeText={setNewComment}
              multiline
              style={styles.textArea}
            />

            {/* ---------- BUTTONS ROW ---------- */}
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: '#6B7280', flex: 1, marginRight: 10 }]}
                onPress={() => {
                  setModalVisible(false);
                  setNewComment('');
                  setSelectedCategory('');
                }}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.submitButton, { flex: 1 }]}
                onPress={handleAddFeedback}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>


    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  searchContainer: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 30,
    elevation: 8,
    zIndex: 20,
  },

  searchInput: { flex: 1, marginLeft: 10 },

  searchResults: {
    position: 'absolute',
    top: 110,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 14,
    elevation: 8,
    zIndex: 20,
    overflow: 'hidden',
  },

  searchItem: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    backgroundColor: 'white',
  },

  sheetContent: { flex: 1, paddingHorizontal: 20 },

  title: { fontSize: 20, fontWeight: '800' },

  subtitle: { color: '#6B7280', marginBottom: 15 },

  feedbackCard: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
  },

  tag: { fontSize: 10, fontWeight: '700', color: '#4F46E5' },

  user: { marginTop: 6, fontSize: 12, color: '#6B7280' },

  addButton: {
    marginTop: 20,
    backgroundColor: '#4F46E5',
    padding: 14,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },

  addText: { color: 'white', marginLeft: 6 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },

  modalBox: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
  },

  modalTitle: { fontSize: 18, fontWeight: '700' },

  textArea: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    marginTop: 15,
    minHeight: 80,
  },

  submitButton: {
    backgroundColor: '#4F46E5',
    padding: 14,
    borderRadius: 14,
    marginTop: 15,
    alignItems: 'center',
  },
  categoryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 15,
  },

  categoryButton: {
    flex: 1,
    marginHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#4F46E5',
    backgroundColor: 'white',
    alignItems: 'center',
  },

  categoryButtonActive: {
    backgroundColor: '#4F46E5',
  },

  categoryText: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    marginTop: 15,
    justifyContent: 'space-between',
  },


  categoryTextActive: {
    color: 'white',
  },
  routeCard: {
    position: 'absolute',
    top: 120,
    alignSelf: 'center',
    backgroundColor: 'white',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',

    // Shadow (iOS)
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,

    // Shadow (Android)
    elevation: 8,
  },

  routeTime: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginRight: 10,
  },

  routeDistance: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },

  searchOverlay: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    zIndex: 50,
  },

  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: 'white',
  },

  backButton: {
    padding: 8,
    marginRight: 6,
  },

  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },

  searchOverlayInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 15,
    color: '#111827',
  },

  floatingButton: {
    position: 'absolute',
    bottom: 85,
    right: 15,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',

    // Shadow iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,

    // Shadow Android
    elevation: 8,
  },
  resetButton: {
    position: 'absolute',
    bottom: 155,
    right: 15,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',

    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8,
  },

  startButton: {
    position: "absolute",
    bottom: 220,
    alignSelf: "center",
    backgroundColor: "#22C55E",
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 30,

    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 8,
  },

  startNavButton: {
    backgroundColor: "#22C55E",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 10,
  },

  startNavText: {
    color: "white",
    fontWeight: "700",
    fontSize: 16,
  },

  mapControls: {
    position: "absolute",
    bottom: 100,
    left: 15,
    gap: 12,
  },

  mapButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "white",
    justifyContent: "center",
    alignItems: "center",

    // Soft shadow (modern style)
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,

    elevation: 6,
  },

  alertBox: {
    position: "absolute",
    top: 110,
    left: 20,
    right: 20,
    backgroundColor: "#FEF3C7",
    padding: 12,
    borderRadius: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    zIndex: 30,
  },

  alertText: {
    color: "#92400E",
    fontWeight: "600",
  },

  alertButton: {
    backgroundColor: "#F59E0B",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

});