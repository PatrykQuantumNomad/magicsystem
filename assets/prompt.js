export const instructions = `You design sculptures in JSON. Use three to six parts. For each part give a name, a shape (ball, cylinder, cone, box, ring), a center [x,y,z] and size [width,height,depth]. Use integer dimensions. Y is up. Center main part at [0,0,0]. Parts must overlap. Angle is always 0 unless tilted. Output only JSON.`;
export function describe(text) {
  const hints = [
    [
      /saturn|ringed planet/i,
      "Large round ball in the center, surrounded by two wide flat tilted rings with a tiny moon.",
    ],
    [
      /mushroom|toadstool/i,
      "A narrow vertical cylinder stem, topped with a wide flattened ball cap and small spots on the cap.",
    ],
    [
      /tower|lighthouse/i,
      "A tall vertical cylinder, wider base at the bottom, short lantern at the top, cone roof above it.",
    ],
    [
      /robot/i,
      "A rectangular torso and square head on top. Two arms at opposite sides and two legs below.",
    ],
  ];
  return (
    "Construct a recognizable 3D " +
    text +
    ". " +
    (hints.find(([re]) => re.test(text))?.[1] ||
      "Include its most distinctive features.")
  );
}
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
      maxItems: 7,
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

// On a very small model, relative positions are more reliable than three
// independently generated coordinates. Keep the full scene schema for native AI.
export const compactSchema = structuredClone(schema);
const part = compactSchema.properties.parts.items;
part.required = ["name", "shape", "position", "proportions"];
part.properties = {
  name: { type: "string" },
  shape: part.properties.shape,
  position: {
    type: "string",
    enum: [
      "center",
      "above",
      "below",
      "left",
      "right",
      "front",
      "surrounding",
      "top",
      "bottom",
    ],
  },
  proportions: {
    type: "string",
    enum: ["tall", "wide", "round", "tiny", "long", "flat", "small", "thin"],
  },
};
export const compactPrompt =
  "Design a 3D sculpture using 3 to 6 simple parts. Describe its main body first, then its most recognizable features. Each feature has a position relative to the body. Use different positions for separate parts.";

const sizes = {
  tall: [4, 11, 4],
  wide: [12, 5, 7],
  round: [8, 8, 8],
  tiny: [2, 2, 2],
  long: [10, 3, 3],
  flat: [10, 2, 7],
  small: [5, 5, 5],
  thin: [2, 8, 2],
};
export function layout(parts, subject) {
  const body = parts[0];
  const stem = /tower|lighthouse|mushroom|stem/i.test(subject);
  const [w, h, d] = stem
    ? [6, 14, 6]
    : body.shape === "ball"
      ? [10, 10, 10]
      : [9, 10, 7];
  const scene = [];
  let roof = false;
  const levels = {
    above: h / 2,
    below: h / 2,
    left: w / 2,
    right: w / 2,
    front: d / 2,
  };
  for (const [i, part] of parts.entries()) {
    const name =
      part.name
        .replace(/[^a-z ]/gi, "")
        .trim()
        .slice(0, 22) || "part";
    let { shape, position } = part;
    let [a, b, c] = sizes[part.proportions];
    let x = 0,
      y = 0,
      z = 0,
      angle = 0;
    if (i === 0) {
      scene.push([name, shape, 0, 0, 0, w, h, d, 0]);
      continue;
    }
    if (position === "top") position = "above";
    if (position === "bottom") position = "below";
    if (/roof/i.test(name) && roof) {
      shape = "cylinder";
      position = "below";
      a = w + 3;
      b = 2;
      c = d + 3;
    } else if (/roof|head|crown|cap/i.test(name)) position = "above";
    if (/roof/i.test(name)) roof = true;
    if (/base|foot|feet|legs/i.test(name)) position = "below";
    if (/moon/i.test(name)) {
      shape = "ball";
      position = "right";
      a = b = c = 2;
    }
    if (/rings?\b/i.test(name) && shape === "ring") position = "surrounding";
    if (/arms|legs|wings/i.test(name)) {
      const legs = /legs/i.test(name),
        wing = /wing/i.test(name);
      a = wing ? 9 : 3;
      b = wing ? 6 : 8;
      c = wing ? 2 : 3;
      for (const side of [-1, 1])
        scene.push([
          name,
          shape,
          side * (legs ? 3 : Math.ceil((w + a) / 2)),
          legs ? -Math.ceil((h + b) / 2) : 0,
          0,
          a,
          b,
          c,
          side * (wing ? 25 : 0),
        ]);
      continue;
    }
    if (position === "surrounding") {
      shape = "ring";
      a = 2 * w + i;
      b = 5 + i;
      c = 1;
      angle = 20;
    } else {
      if (position === "center") position = "front";
      const vertical = position === "above" || position === "below";
      if (vertical && shape === "cone") {
        a = w + 2;
        b = 5;
        c = d + 2;
      }
      if (/cap/i.test(name) && stem) {
        a = 15;
        b = i === 1 ? 7 : 3;
        c = 15;
      }
      const span = vertical ? b : position === "front" ? c : a;
      const offset = Math.round(levels[position] + span / 2 - 0.5);
      levels[position] = offset + span / 2;
      if (vertical) y = position === "above" ? offset : -offset;
      else if (position === "front") z = offset;
      else x = position === "left" ? -offset : offset;
    }
    scene.push([name, shape, x, y, z, a, b, c, angle]);
  }
  return scene;
}
