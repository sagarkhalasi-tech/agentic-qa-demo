import { OpenAPIObject } from 'openapi3-ts/oas31';
import { ClassifyResponseSchema } from '../types/schemas.js';

export interface ContractDriftFinding {
  path: string;
  severity: 'error' | 'warning';
  message: string;
}

const IMPLEMENTED_ROUTES = [
  { method: 'get', path: '/health' },
  { method: 'post', path: '/api/classify' }
] as const;

export function detectContractDrift(spec: OpenAPIObject): ContractDriftFinding[] {
  const findings: ContractDriftFinding[] = [];
  const paths = spec.paths ?? {};

  for (const route of IMPLEMENTED_ROUTES) {
    const pathItem = paths[route.path];
    if (!pathItem) {
      findings.push({
        path: route.path,
        severity: 'error',
        message: `Implemented route ${route.method.toUpperCase()} ${route.path} missing from OpenAPI paths`
      });
      continue;
    }

    const operation = pathItem[route.method];
    if (!operation) {
      findings.push({
        path: route.path,
        severity: 'error',
        message: `OpenAPI path ${route.path} missing ${route.method.toUpperCase()} operation`
      });
    }
  }

  for (const [path, pathItem] of Object.entries(paths)) {
    if (!pathItem) continue;
    for (const method of ['get', 'post', 'put', 'patch', 'delete'] as const) {
      if (!pathItem[method]) continue;
      const implemented = IMPLEMENTED_ROUTES.some(r => r.path === path && r.method === method);
      if (!implemented) {
        findings.push({
          path,
          severity: 'error',
          message: `OpenAPI documents ${method.toUpperCase()} ${path} but no matching implementation registry entry`
        });
      }
    }
  }

  const classifyPath = paths['/api/classify']?.post;
  const responseSchema = classifyPath?.responses?.['200']?.content?.['application/json']?.schema as
    | { required?: string[]; properties?: Record<string, unknown> }
    | undefined;

  const zodKeys = Object.keys(ClassifyResponseSchema.shape).sort();
  const openApiRequired = [...(responseSchema?.required ?? [])].sort();
  const openApiProps = Object.keys(responseSchema?.properties ?? {}).sort();

  if (JSON.stringify(zodKeys) !== JSON.stringify(openApiRequired)) {
    findings.push({
      path: '/api/classify',
      severity: 'error',
      message: `Response required fields drift. Zod=${zodKeys.join(',')} OpenAPI required=${openApiRequired.join(',')}`
    });
  }

  if (JSON.stringify(zodKeys) !== JSON.stringify(openApiProps)) {
    findings.push({
      path: '/api/classify',
      severity: 'warning',
      message: `Response properties drift. Zod=${zodKeys.join(',')} OpenAPI properties=${openApiProps.join(',')}`
    });
  }

  return findings;
}

export function hasBlockingContractDrift(findings: ContractDriftFinding[]): boolean {
  return findings.some(f => f.severity === 'error');
}
