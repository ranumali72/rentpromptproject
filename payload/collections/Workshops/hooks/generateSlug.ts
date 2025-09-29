import { FieldHook } from "payload/types";
import slugify from "slugify";

const autoGenerateSlug: FieldHook = async ({ value, data, operation }) => {
  if (operation === 'create' && !value && data?.title) {
    return slugify(data.title, {
      lower: true,
      strict: true,
      remove: /[*+~.()'"!:@]/g,
    });
  }
  return value;
};

export default autoGenerateSlug;
