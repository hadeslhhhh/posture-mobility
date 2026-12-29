// Colour per body area, used to tint workout cards so the library is easy to scan.
export const AREA_COLOR = {
  neck: { bg: "#FFE3D6", fg: "#B84A22" },
  upper_back: { bg: "#D3EFEA", fg: "#17706A" },
  lower_back: { bg: "#FFEFC0", fg: "#8A6200" },
  hips: { bg: "#E0EFD3", fg: "#3F6E2A" },
  legs: { bg: "#DCE7FA", fg: "#355B9A" },
  full_body: { bg: "#FCE1EC", fg: "#9C3D66" },
};
export const areaColor = (group) => AREA_COLOR[group] || AREA_COLOR.full_body;

// Colour per main page in the side menu.
export const NAV_COLOR = {
  "/today": "#F07B53",
  "/workouts": "#2BA39A",
  "/journal": "#E0A100",
  "/equipment": "#4A78C2",
  "/profile": "#7A9A55",
};
