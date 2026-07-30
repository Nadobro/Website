import React from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';
import { useColors } from '@/hooks/useColors';

interface GlowButtonProps {
  label: string;
  url: string;
  icon: keyof typeof Feather.glyphMap;
  variant?: 'primary' | 'outline';
  testID?: string;
}

export function GlowButton({
  label,
  url,
  icon,
  variant = 'primary',
  testID,
}: GlowButtonProps) {
  const colors = useColors();
  const isPrimary = variant === 'primary';

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Linking.openURL(url);
  };

  return (
    <Pressable
      testID={testID}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        isPrimary
          ? { backgroundColor: colors.primary, borderColor: colors.primary }
          : { backgroundColor: 'transparent', borderColor: colors.border },
        pressed && { opacity: 0.75, transform: [{ scale: 0.98 }] },
        isPrimary && {
          shadowColor: colors.primary,
          shadowOpacity: 0.5,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 0 },
          elevation: 8,
        },
      ]}
    >
      <View style={styles.inner}>
        <Feather
          name={icon}
          size={18}
          color={isPrimary ? colors.primaryForeground : colors.foreground}
        />
        <Text
          style={[
            styles.label,
            { color: isPrimary ? colors.primaryForeground : colors.foreground },
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 12,
    borderWidth: 1.5,
    paddingVertical: 15,
    paddingHorizontal: 24,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  label: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 15,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});
