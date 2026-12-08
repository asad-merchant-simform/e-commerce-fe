import { useReward, type AnimationType } from "partycles";

export function useParticleAnimation(rewardId: string, animationType: AnimationType = 'confetti') {
    const { reward } = useReward(rewardId, animationType, {
        colors: [
        "#f44336",
        "#e91e63",
        "#9c27b0",
        "#673ab7",
        "#3f51b5",
        "#2196f3"
      ],
      effects: {
        flutter: true
      },
      particleCount: 200,
      spread: 260,
      startVelocity: 18,
      elementSize: 25,
      lifetime: 198,
      physics: {
        gravity: 0.35,
        wind: 0,
        friction: 0.98
      },
    })
    return { reward }
}

// {
//   "animationType": "confetti",
//   "particleCount": 200,
//   "spread": 131,
//   "startVelocity": 18,
//   "elementSize": 25,
//   "lifetime": 198,
//   "physics": {
//     "gravity": 0.35,
//     "wind": 0,
//     "friction": 0.98
//   },
//   "effects": {
//     "flutter": true
//   },
//   "colors": [
//     "#f44336",
//     "#e91e63",
//     "#9c27b0",
//     "#673ab7",
//     "#3f51b5",
//     "#2196f3"
//   ]
// }