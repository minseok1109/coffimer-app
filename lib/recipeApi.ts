import type {
  CreateRecipeInput,
  CreateRecipeRequest,
  Recipe,
  RecipeStep,
  RecipeStepInsert,
} from '@/types/recipe';
import type { RecipeFormData } from '@/types/recipe-form';
import type { RecipeEditFormData } from '@/lib/validation/recipeSchema';

interface NormalizedRecipeStep {
  step_index: number;
  time: number;
  title: string;
  description: string | null;
  water: number;
  total_water: number | null;
  duration: number;
}

function buildCumulativeSteps(
  steps: {
    time: number;
    water: number;
    title?: string | null;
    description?: string | null;
  }[]
): NormalizedRecipeStep[] {
  let cumulativeTime = 0;
  let cumulativeWater = 0;

  return steps.map((step, index) => {
    cumulativeTime += step.time;
    cumulativeWater += step.water;

    return {
      step_index: index,
      time: cumulativeTime,
      title: step.title || `Step ${index + 1}`,
      description: step.description || null,
      water: step.water || 0,
      total_water: cumulativeWater || null,
      duration: step.time,
    };
  });
}

/**
 * 폼 데이터를 데이터베이스 형식으로 변환 (생성용)
 */
export function transformFormDataToRecipe(
  formData: RecipeFormData,
  userId: string
): CreateRecipeRequest {
  // 총 시간 계산 (모든 단계의 소요 시간 합계)
  const totalTime = formData.steps.reduce((sum, step) => {
    return sum + Number.parseInt(step.time);
  }, 0);

  // 물 온도 기본값 설정 (일반적인 드립 온도)
  const waterTemperature = 92;

  // 비율 계산 (물:커피)
  const coffeeAmount = Number.parseInt(formData.coffeeAmount);
  const waterAmount = Number.parseInt(formData.waterAmount);
  const ratio = waterAmount / coffeeAmount;

  // 그라인더 정보 처리
  let micron = null;
  let grinderModel = null;
  let grinderClicks = null;

  if (formData.grindInputMode === 'micron' && formData.grindMicrons) {
    micron = Number.parseInt(formData.grindMicrons);
  } else if (formData.grindInputMode === 'grinder') {
    if (formData.grindGrinder) {
      grinderModel = formData.grindGrinder;
    }
    if (formData.grindClicks) {
      grinderClicks = Number.parseInt(formData.grindClicks);
    }
  }

  const recipe: Omit<Recipe, 'id' | 'created_at' | 'updated_at'> = {
    owner_id: userId,
    name: formData.title,
    total_time: totalTime,
    coffee: coffeeAmount,
    water: waterAmount,
    water_temperature: waterTemperature,
    dripper: formData.dripper || null,
    filter: formData.filter || null,
    ratio,
    description: formData.description || null,
    micron,
    grinder_model: grinderModel,
    grinder_clicks: grinderClicks,
    youtube_url: formData.youtubeUrl || null,
    is_public: formData.isPublic,
    brewing_type: 'hot', // 기본값: 핫 브루잉
    deleted_at: null,
  };

  const steps: Omit<RecipeStep, 'id' | 'recipe_id'>[] = buildCumulativeSteps(
    formData.steps.map((step) => ({
      ...step,
      time: Number.parseInt(step.time),
      water: Number.parseInt(step.waterAmount),
    }))
  );

  return { recipe, steps };
}

/**
 * 수정용 폼 데이터를 데이터베이스 형식으로 변환
 */
export function transformEditFormDataToRecipe(
  formData: RecipeEditFormData
): CreateRecipeInput {
  // 레시피 데이터는 그대로 사용
  const recipe = formData.recipe;

  const steps: Omit<RecipeStepInsert, 'recipe_id'>[] = buildCumulativeSteps(
    formData.steps.map((step) => ({
      ...step,
      time: step.time || 0,
      water: step.water || 0,
    }))
  );

  return { recipe, steps };
}
