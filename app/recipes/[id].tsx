import { getDripperLabel } from '@/constants/dripperOptions';
import { getFilterLabel } from '@/constants/filterOptions';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useRecipe } from '@/hooks/useRecipes';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  calculateActualTotalTime,
  formatTime,
  formatTimeKorean,
} from '../../lib/timer/formatters';

export default function RecipeDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { data: recipe, isLoading } = useRecipe(id as string);
  const { track, screen } = useAnalytics();

  useEffect(() => {
    if (recipe) {
      track('recipe_viewed', {
        recipe_id: recipe.id,
        recipe_name: recipe.name,
      });
      screen('RecipeDetail', {
        recipe_id: recipe.id,
        recipe_name: recipe.name,
      });
    }
  }, [recipe, track, screen]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={[styles.container, styles.centered]}>
          <ActivityIndicator color="#8B4513" size="large" />
          <Text style={styles.loadingText}>레시피를 불러오는 중...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!recipe) {
    return (
      <>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons color="#333" name="arrow-back" size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>레시피 상세</Text>
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>레시피를 찾을 수 없습니다.</Text>
        </View>
      </>
    );
  }

  const handleStartRecipe = () => {
    if (recipe) {
      track('recipe_started', {
        recipe_id: recipe.id,
        recipe_name: recipe.name,
        total_time: calculateActualTotalTime(recipe.recipe_steps || []),
      });
    }
    router.push(`/recipes/timer/${recipe.id}`);
  };

  const handleYouTubePress = async () => {
    if (!recipe.youtube_url) return;

    // Track YouTube video click
    track('screen_view', { screen_name: 'YouTube' });
    try {
      const supported = await Linking.canOpenURL(recipe.youtube_url);
      if (supported) {
        await Linking.openURL(recipe.youtube_url);
      } else {
        Alert.alert('오류', 'YouTube 앱을 열 수 없습니다.');
      }
    } catch {
      Alert.alert('오류', 'YouTube 영상을 열 수 없습니다.');
    }
  };

  return (
    <>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons color="#333" name="arrow-back" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>레시피 상세</Text>
      </View>

      <ScrollView style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>{recipe.name}</Text>
          <Text style={styles.description}>{recipe.description}</Text>

          <View style={styles.infoGrid}>
            <View style={styles.infoCard}>
              <Ionicons color="#D2691E" name="cafe-outline" size={20} />
              <Text style={styles.infoLabel}>원두</Text>
              <Text style={styles.infoValue}>{recipe.coffee}g</Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons color="#4A90E2" name="water-outline" size={20} />
              <Text style={styles.infoLabel}>물</Text>
              <Text style={styles.infoValue}>{recipe.water}ml</Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons color="#666" name="time-outline" size={20} />
              <Text style={styles.infoLabel}>소요시간</Text>
              <Text style={styles.infoValue}>
                {formatTimeKorean(
                  calculateActualTotalTime(recipe.recipe_steps || [])
                )}
              </Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons color="#FF6B6B" name="thermometer-outline" size={20} />
              <Text style={styles.infoLabel}>물 온도</Text>
              <Text style={styles.infoValue}>{recipe.water_temperature}°C</Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons color="#8B4513" name="funnel-outline" size={20} />
              <Text style={styles.infoLabel}>드리퍼</Text>
              <Text style={styles.infoValue}>
                {getDripperLabel(recipe?.dripper ?? '') || '미지정'}
              </Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons color="#4ECDC4" name="analytics-outline" size={20} />
              <Text style={styles.infoLabel}>비율</Text>
              <Text style={styles.infoValue}>1:{recipe.ratio}</Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons color="#8B7355" name="filter-outline" size={20} />
              <Text style={styles.infoLabel}>필터</Text>
              <Text style={styles.infoValue}>
                {getFilterLabel(recipe?.filter ?? '') || '미지정'}
              </Text>
            </View>
            <View style={styles.infoCard}>
              <Ionicons
                color={recipe.micron ? '#8B4513' : '#999'}
                name="cog-outline"
                size={20}
              />
              <Text style={styles.infoLabel}>분쇄도</Text>
              <Text style={styles.infoValue}>
                {recipe.micron ? `${recipe.micron}μm` : '미지정'}
              </Text>
            </View>
          </View>

          {recipe.recipe_steps && recipe.recipe_steps.length > 0 && (
            <View style={styles.stepsContainer}>
              <Text style={styles.sectionTitle}>단계</Text>
              {recipe.recipe_steps.map((step, index) => (
                <View key={index} style={styles.stepCard}>
                  <View style={styles.stepHeader}>
                    <View style={styles.stepNumber}>
                      <Text style={styles.stepNumberText}>{index + 1}</Text>
                    </View>
                    <View style={styles.stepInfo}>
                      <Text style={styles.stepTitle}>{step.title}</Text>
                      <Text style={styles.stepTime}>
                        {formatTime(step.time)}
                      </Text>
                    </View>
                    <View style={styles.stepWater}>
                      <Text style={styles.stepWaterText}>{step.water}ml</Text>
                      {step.total_water && (
                        <Text style={styles.stepTotalWater}>
                          (총 {step.total_water}ml)
                        </Text>
                      )}
                    </View>
                  </View>
                  <Text style={styles.stepDescription}>{step.description}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
      <View style={styles.buttonContainer}>
        <View style={styles.secondaryButtonRow}>
          {recipe.youtube_url && (
            <TouchableOpacity
              onPress={handleYouTubePress}
              style={styles.secondaryButton}
            >
              <Ionicons color="#FF0000" name="logo-youtube" size={18} />
              <Text style={styles.secondaryButtonText}>YouTube</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={async () => {
              // Track grinder guide link click
              track('external_link_clicked', {
                link_type: 'grinder_guide',
                url: 'https://community.unspecialty.com/compass/grinder',
              });
              await Linking.openURL(
                'https://community.unspecialty.com/compass/grinder'
              );
            }}
            style={[
              styles.secondaryButton,
              !recipe.youtube_url && styles.fullWidthButton,
            ]}
          >
            <Ionicons color="#8B4513" name="open-outline" size={18} />
            <Text style={styles.secondaryButtonText}>분쇄도 가이드</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          onPress={handleStartRecipe}
          style={styles.startButton}
        >
          <Ionicons color="white" name="play" size={20} />
          <Text style={styles.startButtonText}>레시피 시작하기</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    marginTop: 0,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 16,
    color: '#333',
  },
  content: {
    padding: 20,
    paddingTop: 120,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#666',
    lineHeight: 24,
    marginBottom: 24,
  },
  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  infoCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    minHeight: 90,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  stepsContainer: {
    marginBottom: 32,
  },
  stepCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D2691E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepInfo: {
    flex: 1,
    marginLeft: 12,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  stepTime: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  stepWater: {
    alignItems: 'flex-end',
  },
  stepWaterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  stepTotalWater: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 32,
    gap: 12,
  },
  secondaryButtonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 14,
    gap: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  fullWidthButton: {
    flex: 0,
    width: '100%',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: '#8B4513',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8B4513',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#A0522D',
    borderRadius: 16,
    padding: 20,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  startButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
  },
});
