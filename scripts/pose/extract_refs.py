import sys, json, glob, os
import numpy as np, cv2, mediapipe as mp
mp_pose = mp.solutions.pose
out = {}
files = sorted(glob.glob(sys.argv[1] + "/*.webp"))
with mp_pose.Pose(static_image_mode=True, model_complexity=1, min_detection_confidence=0.3) as pose:
    for f in files:
        img = cv2.imread(f)
        if img is None:
            from PIL import Image
            img = cv2.cvtColor(np.asarray(Image.open(f).convert("RGB")), cv2.COLOR_RGB2BGR)
        h, w = img.shape[:2]
        r = pose.process(cv2.cvtColor(img, cv2.COLOR_BGR2RGB))
        name = os.path.basename(f)[:-5]
        if not r.pose_landmarks:
            out[name] = None; continue
        lm = [[p.x, p.y, p.visibility] for p in r.pose_landmarks.landmark]
        out[name] = {"w": w, "h": h, "lm": lm}
json.dump(out, open(sys.argv[2], "w"))
ok = [k for k, v in out.items() if v]; bad = [k for k, v in out.items() if not v]
print(len(ok), "detected /", len(out)); print("missed:", bad)
