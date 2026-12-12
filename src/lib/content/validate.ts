import Ajv2020, { type ErrorObject } from "ajv/dist/2020";
import schema from "../../../content/schema/concept-node.schema.json";

const ajv = new Ajv2020({ allErrors: true, strict: false });
const validateFn = ajv.compile(schema);

export type ValidationIssue = { path: string; message: string };

export type ValidationResult =
  | { valid: true }
  | { valid: false; issues: ValidationIssue[] };

function toIssue(error: ErrorObject): ValidationIssue {
  const path = error.instancePath || "/";
  const extra =
    error.keyword === "required"
      ? ` (${String((error.params as { missingProperty?: string }).missingProperty)})`
      : "";
  return { path, message: `${error.message ?? "invalid"}${extra}` };
}

/** 개념 노드 JSON 하나를 스키마로 검증한다. */
export function validateConceptNode(data: unknown): ValidationResult {
  if (validateFn(data)) return { valid: true };
  return { valid: false, issues: (validateFn.errors ?? []).map(toIssue) };
}
