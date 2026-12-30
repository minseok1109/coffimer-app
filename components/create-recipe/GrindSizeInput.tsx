import { createRecipeStyles } from '@/styles/create-recipe.styles';
import type React from 'react';
import { Text, View } from 'react-native';
import { GrindNotes, MicronDirectInput } from './grind-size';

interface GrindSizeInputProps {
  hasAttemptedNext?: boolean;
}

export const GrindSizeInput: React.FC<GrindSizeInputProps> = ({
  hasAttemptedNext = false,
}) => {
  return (
    <View style={createRecipeStyles.inputGroup}>
      <Text style={createRecipeStyles.label}>분쇄도 (선택사항)</Text>

      <MicronDirectInput hasAttemptedNext={hasAttemptedNext} />
      <GrindNotes hasAttemptedNext={hasAttemptedNext} />
    </View>
  );
};
