import React, { useState, useEffect } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator } from 'react-native';
import api from '../api';
import BillCard from '../components/BillCard';
import { colors, spacing } from '../theme';

export default function TopBillsScreen({ navigation }) {
  const [bills, setBills]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/bills/top', { params: { limit: 50 } })
      .then(res => setBills(res.data.bills || []))
      .catch(console.warn)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <ActivityIndicator color={colors.cyanData} style={{ flex: 1, backgroundColor: colors.navy }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={bills}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <BillCard
            bill={item}
            onMarkRead={async (id) => {
              await api.post(`/bills/${id}/read`);
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.navy },
  list:      { padding: spacing.md },
});
