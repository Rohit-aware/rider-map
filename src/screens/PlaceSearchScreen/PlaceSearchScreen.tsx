import React from 'react';
import {
  View,
  StyleSheet,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Keyboard,
  StatusBar
} from 'react-native';
import { Search, MapPin, X, ChevronLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { usePlaceSearch } from '../../features/placeSearch/hooks/usePlaceSearch';
import { useTrackingStore } from '../../ride/store/trackingStore';
import { COLORS } from '../../constants';
import { PlaceSuggestion } from '../../features/placeSearch/types';
import { SafeAreaView } from 'react-native-safe-area-context';

export const PlaceSearchScreen = () => {
  const navigation = useNavigation();
  const { query, setQuery, results, isLoading, error } = usePlaceSearch();
  const setSelectedDestination = useTrackingStore((s) => s.setSelectedDestination);

  const handleSelect = (item: PlaceSuggestion) => {
    setSelectedDestination({
      latitude: item.latitude,
      longitude: item.longitude,
      name: item.title,
      address: item.subtitle,
    });
    Keyboard.dismiss();
    navigation.goBack();
  };

  const renderItem = ({ item }: { item: PlaceSuggestion }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => handleSelect(item)}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <MapPin size={20} color={COLORS.textSecondary} />
      </View>
      <View style={styles.itemContent}>
        <Text style={styles.itemTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.itemSubtitle} numberOfLines={1}>{item.subtitle}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.surface} />
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <ChevronLeft size={28} color={COLORS.text} />
            </TouchableOpacity>
            <Text style={styles.title}>Where to?</Text>
            <View style={{ width: 40 }} />
          </View>
          <View style={styles.searchBar}>
            <Search size={20} color={COLORS.textMuted} style={styles.searchIcon} />
            <TextInput
              style={styles.input}
              placeholder="Search destination"
              placeholderTextColor={COLORS.textMuted}
              value={query}
              onChangeText={setQuery}
              autoFocus
              clearButtonMode="while-editing"
              returnKeyType="search"
            />
            {isLoading && (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 8, paddingRight: 8 }}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={{ marginLeft: 6, color: COLORS.primary, fontSize: 13, fontWeight: '600' }}>
                  Searching...
                </Text>
              </View>
            )}
          </View>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          style={styles.list}
          ListEmptyComponent={
            !isLoading && query.length >= 3 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No locations found</Text>
              </View>
            ) : null
          }
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.surface },
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, paddingTop: 12 },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  backBtn: { padding: 4, marginLeft: -8 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 56,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  searchIcon: { marginRight: 12 },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
    height: '100%',
  },
  loader: { marginLeft: 8 },
  list: { flex: 1 },
  listContent: { paddingBottom: 20 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  itemContent: { flex: 1 },
  itemTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  itemSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4 },
  errorText: { color: COLORS.danger, padding: 20, textAlign: 'center' },
  emptyState: { padding: 40, alignItems: 'center' },
  emptyText: { color: COLORS.textMuted, fontSize: 15, fontWeight: '500' },
});
