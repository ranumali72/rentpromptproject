// Whether an image model needs, can use, or ignores an input image. Mirrors the
// rule RentForm uses to block submission: a model that accepts image input and
// isn't flagged `optional` cannot run without one.
export type ImageInputMode = "required" | "optional" | "none";

export const IMAGE_REQUIRED_ERROR = "Image input required";

export const getImageInputMode = (model: {
  mediaCapabilities?: any;
}): ImageInputMode => {
  const caps = model?.mediaCapabilities?.image;
  if (!caps) return "none";
  if (caps.optional) return "optional";
  if (caps.acceptsInput || caps.multipleImages) return "required";
  return "none";
};

export const requiresImageInput = (model: { mediaCapabilities?: any }) =>
  getImageInputMode(model) === "required";
