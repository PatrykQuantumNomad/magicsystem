export const instructions = `Build a recognizable 3D sculpture of the described object. Respond only with JSON {"parts":[...]}. Use 3 to 12 distinct, overlapping parts. Each part has name (English letters and spaces), shape (ball, box, cylinder, cone, or ring), center [x,y,z], size [width,height,depth], angle (integer degrees counterclockwise). Use integer coordinates from -20 to 20, full sizes from 1 to 30. X right, Y up, Z toward viewer. Front view. Cone points up. Ring lies in XY plane. A ball can be stretched into an ellipsoid. Mirror left and right details. Keep the silhouette clear. No ground plane.
Example for a tree: {"parts":[{"name":"trunk","shape":"cylinder","center":[0,-6,0],"size":[3,8,3],"angle":0},{"name":"lower branches","shape":"cone","center":[0,0,0],"size":[15,12,15],"angle":0},{"name":"crown","shape":"cone","center":[0,6,0],"size":[10,10,10],"angle":0}]}`;
const triple = {
  type: "array",
  items: { type: "integer" },
  minItems: 3,
  maxItems: 3,
};
export const schema = {
  type: "object",
  required: ["parts"],
  additionalProperties: false,
  properties: {
    parts: {
      type: "array",
      minItems: 3,
      maxItems: 12,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "shape", "center", "size", "angle"],
        properties: {
          name: { type: "string" },
          shape: {
            type: "string",
            enum: ["ball", "cone", "box", "ring", "cylinder"],
          },
          center: triple,
          size: {
            ...triple,
            items: { type: "integer", minimum: 1, maximum: 30 },
          },
          angle: { type: "integer" },
        },
      },
    },
  },
};
export function decode(text) {
  const { parts } = JSON.parse(
    text.replace(/^\s*<think>[\s\S]*?<\/think>\s*/, ""),
  );
  return parts.map(({ name, shape, center, size, angle }) => [
    String(name)
      .replace(/[^a-zA-Z ]/g, "")
      .trim()
      .slice(0, 22) || "part",
    shape,
    ...center,
    ...size.map((v) => (v === 0 ? 1 : v)),
    angle,
  ]);
}
