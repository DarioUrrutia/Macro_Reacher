import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useUserProfile } from '../src/hooks/useUserProfile';
import { COLORS } from '../src/constants/theme';

export default function Index() {
  const router = useRouter();
  const { profile, loading } = useUserProfile();

  useEffect(() => {
    if (loading) return;
    if (profile) {
      router.replace('/(tabs)/dashboard');
    } else {
      router.replace('/onboarding');
    }
  }, [profile, loading]);

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.white }}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );
}
