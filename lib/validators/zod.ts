import { z } from "zod";

// Every schema in the app imports `z` from here instead of from "zod".
//
// Zod 4 rewrote all of its built-in error messages ("Required" became
// "Invalid input: expected string, received undefined", "Invalid email"
// became "Invalid email address", …). Forms show these texts to users via
// zodResolver whenever a schema has no explicit message for a case — e.g. a
// Select or radio group left empty — so this installs Zod 3's default texts
// as Zod 4's global error map. Explicit per-schema messages still take
// precedence; issue codes not listed here fall back to Zod 4's own texts.

// Zod 3's names for the type of a received value (`ZodParsedType`).
function receivedType(data: unknown): string {
  switch (typeof data) {
    case "undefined":
    case "string":
    case "boolean":
    case "function":
    case "bigint":
    case "symbol":
      return typeof data;
    case "number":
      return Number.isNaN(data) ? "nan" : "number";
    default:
      if (Array.isArray(data)) return "array";
      if (data === null) return "null";
      if (typeof (data as any).then === "function" && typeof (data as any).catch === "function") return "promise";
      if (data instanceof Map) return "map";
      if (data instanceof Set) return "set";
      if (data instanceof Date) return "date";
      return "object";
  }
}

const joinValues = (values: readonly unknown[], separator = " | ") =>
  values.map((value) => (typeof value === "string" ? `'${value}'` : value)).join(separator);

const zod3ErrorMap: z.core.$ZodErrorMap = (issue) => {
  switch (issue.code) {
    case "invalid_type": {
      const received = receivedType(issue.input);
      if (received === "undefined") return "Required";
      // Zod 3 reported records as expecting an "object".
      return `Expected ${issue.expected === "record" ? "object" : issue.expected}, received ${received}`;
    }
    case "invalid_value": {
      const defType = (issue.inst as any)?._zod?.def?.type;
      if (defType === "enum") {
        const received = receivedType(issue.input);
        if (received === "undefined") return "Required";
        if (received !== "string") return `Expected ${joinValues(issue.values)}, received ${received}`;
        return `Invalid enum value. Expected ${joinValues(issue.values)}, received '${issue.input}'`;
      }
      if (defType === "literal") return `Invalid literal value, expected ${JSON.stringify(issue.values[0])}`;
      return undefined;
    }
    case "too_small": {
      const { origin, minimum, inclusive, exact } = issue;
      if (origin === "string")
        return `String must contain ${exact ? "exactly" : inclusive ? "at least" : "over"} ${minimum} character(s)`;
      if (origin === "array")
        return `Array must contain ${exact ? "exactly" : inclusive ? "at least" : "more than"} ${minimum} element(s)`;
      if (origin === "number")
        return `Number must be ${exact ? "exactly equal to " : inclusive ? "greater than or equal to " : "greater than "}${minimum}`;
      return undefined;
    }
    case "too_big": {
      const { origin, maximum, inclusive, exact } = issue;
      if (origin === "string")
        return `String must contain ${exact ? "exactly" : inclusive ? "at most" : "under"} ${maximum} character(s)`;
      if (origin === "array")
        return `Array must contain ${exact ? "exactly" : inclusive ? "at most" : "less than"} ${maximum} element(s)`;
      if (origin === "number")
        return `Number must be ${exact ? "exactly" : inclusive ? "less than or equal to" : "less than"} ${maximum}`;
      return undefined;
    }
    case "invalid_format":
      if (issue.format === "regex") return "Invalid";
      if (issue.format === "starts_with" || issue.format === "ends_with" || issue.format === "includes") return undefined;
      return `Invalid ${issue.format}`;
    case "custom":
    case "invalid_union":
      return "Invalid input";
    case "unrecognized_keys":
      return `Unrecognized key(s) in object: ${joinValues(issue.keys, ", ")}`;
    case "not_multiple_of":
      return `Number must be a multiple of ${issue.divisor}`;
    default:
      return undefined;
  }
};

z.config({ customError: zod3ErrorMap });

export { z };
export default z;
