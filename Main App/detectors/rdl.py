from core.base_exercise import BaseExercise


class RomanianDeadliftDetector(BaseExercise):
    DOWN_THRESHOLD = 115
    UP_THRESHOLD = 160
    KNEE_BEND_MIN = 135
    MIN_VISIBILITY = 0.7

    LEFT_SHOULDER = 11
    RIGHT_SHOULDER = 12
    LEFT_HIP = 23
    RIGHT_HIP = 24
    LEFT_KNEE = 25
    RIGHT_KNEE = 26
    LEFT_ANKLE = 27
    RIGHT_ANKLE = 28

    def __init__(self):
        super().__init__()

    def reset(self) -> None:
        self.reps = 0
        self.stage = None

    def process(self, landmarks) -> dict:
        left_vis = landmarks[self.LEFT_HIP].visibility + landmarks[self.LEFT_KNEE].visibility
        right_vis = landmarks[self.RIGHT_HIP].visibility + landmarks[self.RIGHT_KNEE].visibility

        if left_vis >= right_vis:
            shoulder_idx = self.LEFT_SHOULDER
            hip_idx = self.LEFT_HIP
            knee_idx = self.LEFT_KNEE
            ankle_idx = self.LEFT_ANKLE
        else:
            shoulder_idx = self.RIGHT_SHOULDER
            hip_idx = self.RIGHT_HIP
            knee_idx = self.RIGHT_KNEE
            ankle_idx = self.RIGHT_ANKLE

        hip_angle = self.calculate_angle(
            self.get_point(landmarks, shoulder_idx),
            self.get_point(landmarks, hip_idx),
            self.get_point(landmarks, knee_idx),
        )

        knee_angle = self.calculate_angle(
            self.get_point(landmarks, hip_idx),
            self.get_point(landmarks, knee_idx),
            self.get_point(landmarks, ankle_idx),
        )

        key_landmarks_visible = (
            landmarks[shoulder_idx].visibility >= self.MIN_VISIBILITY
            and landmarks[hip_idx].visibility >= self.MIN_VISIBILITY
            and landmarks[knee_idx].visibility >= self.MIN_VISIBILITY
            and landmarks[ankle_idx].visibility >= self.MIN_VISIBILITY
        )

        if key_landmarks_visible:
            if hip_angle < self.DOWN_THRESHOLD:
                self.stage = "down"

            if hip_angle >= self.UP_THRESHOLD and self.stage == "down":
                self.stage = "up"
                self.reps += 1

        if key_landmarks_visible and hip_angle < 150 and knee_angle < self.KNEE_BEND_MIN:
            hinge_status = "KNEES TOO BENT"
        elif self.stage == "down":
            hinge_status = "GOOD HINGE" if hip_angle <= self.DOWN_THRESHOLD else "RISING"
        elif self.stage == "up":
            hinge_status = "STANDING"
        else:
            hinge_status = "N/A"

        return {
            "reps": self.reps,
            "hip_angle": int(hip_angle),
            "knee_angle": int(knee_angle),
            "hinge_status": hinge_status,
        }
