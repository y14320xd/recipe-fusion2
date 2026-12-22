// Add or edit entries here to set a recipe's step titles, YouTube IDs, and start times.
// Recipes without an entry use their existing step start values and recipe video URL.
export const recipeStepsConfig = {
  "大蒜乾煎吳郭魚": [
    { stepId: 1, title: "處理並醃魚", youtubeId: "3CxfaB6fk6A", startTime: 0 },
    { stepId: 2, title: "乾煎魚身", youtubeId: "3CxfaB6fk6A", startTime: 19 },
    { stepId: 3, title: "加入大蒜提香", youtubeId: "3CxfaB6fk6A", startTime: 46 },
    { stepId: 4, title: "完成調味並盛盤", youtubeId: "3CxfaB6fk6A", startTime: 71 },
  ],
};

export function buildStepsConfig({
  recipeName,
  steps = [],
  defaultYoutubeId = "",
}) {
  const configuredSteps = recipeStepsConfig[recipeName] || [];

  return steps.map((step, index) => {
    const configured = configuredSteps.find(item => item.stepId === index + 1);
    const configuredStartTime = configured?.startTime ?? step.start ?? 0;

    return {
      stepId: index + 1,
      title: configured?.title || step.title || step.text || `步驟 ${index + 1}`,
      youtubeId: configured?.youtubeId || step.youtubeId || defaultYoutubeId,
      startTime: Number.isFinite(configuredStartTime) ? Math.max(0, configuredStartTime) : 0,
    };
  });
}

export function getYoutubeStepAction(currentYoutubeId, stepConfig) {
  return currentYoutubeId && currentYoutubeId === stepConfig?.youtubeId
    ? "seek"
    : "load";
}
