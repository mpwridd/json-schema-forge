'use client';

import { useState, useCallback, useMemo, useRef, useEffect } from 'react';

// ─── Types ───────────────────────────────────────────────────────────────────

interface Options {
  optionalFields: boolean;
  readonlyFields: boolean;
  exportType: 'interface' | 'type';
  includeJSDoc: boolean;
  nullableVsOptional: boolean;
}

interface OutputState {
  typescript: string;
  zod: string;
  go: string;
}

type TabKey = 'typescript' | 'zod' | 'go' | 'all';

// ─── Examples ────────────────────────────────────────────────────────────────

const EXAMPLES: Record<string, object> = {
  'API Response': {
    status: 'success',
    code: 200,
    data: {
      users: [
        {
          id: 1,
          name: 'Alice Johnson',
          email: 'alice@example.com',
          isActive: true,
          metadata: {
            lastLogin: '2024-01-15T10:30:00Z',
            loginCount: 42,
            preferences: { theme: 'dark', language: 'en', notifications: true },
          },
          tags: ['admin', 'verified'],
          avatar: null,
        },
      ],
      pagination: { page: 1, perPage: 20, total: 1, totalPages: 1 },
    },
    timestamp: '2024-01-15T10:30:00Z',
    requestId: 'req_abc123def456',
  },
  'User Profile': {
    id: 'usr_7f3a2b1c',
    username: 'johndoe',
    email: 'john@example.com',
    profile: {
      firstName: 'John',
      lastName: 'Doe',
      bio: 'Full-stack developer',
      avatar: 'https://example.com/avatar.jpg',
      socialLinks: {
        twitter: '@johndoe',
        github: 'johndoe',
        linkedin: null,
        website: 'https://johndoe.dev',
      },
    },
    settings: {
      theme: 'dark',
      fontSize: 14,
      tabSize: 2,
      wordWrap: true,
      minimap: false,
      lineNumbers: true,
    },
    roles: ['user', 'editor', 'moderator'],
    createdAt: '2023-06-15T08:00:00Z',
    updatedAt: '2024-01-10T14:22:00Z',
    deletedAt: null,
    isVerified: true,
    mfaEnabled: false,
  },
  'E-commerce Product': {
    productId: 'prod_Xk9mN2pL',
    name: 'Mechanical Keyboard',
    slug: 'mechanical-keyboard-pro',
    description: 'Premium mechanical keyboard with Cherry MX switches',
    price: 149.99,
    compareAtPrice: 199.99,
    currency: 'USD',
    sku: 'MK-PRO-001',
    inventory: { quantity: 150, reserved: 12, available: 138, trackInventory: true },
    category: { id: 'cat_electronics', name: 'Electronics', slug: 'electronics' },
    tags: ['keyboard', 'mechanical', 'gaming', 'premium'],
    images: [
      { url: 'https://example.com/img1.jpg', alt: 'Front view', width: 800, height: 600, isPrimary: true },
      { url: 'https://example.com/img2.jpg', alt: 'Side view', width: 800, height: 600, isPrimary: false },
    ],
    variants: [
      { id: 'var_1', name: 'Black - Linear', color: '#000000', switchType: 'linear', price: 149.99, inStock: true },
      { id: 'var_2', name: 'White - Tactile', color: '#FFFFFF', switchType: 'tactile', price: 159.99, inStock: false },
    ],
    ratings: { average: 4.7, count: 238, distribution: { 5: 180, 4: 42, 3: 10, 2: 4, 1: 2 } },
    shipping: { weight: 1.2, dimensions: { length: 45, width: 15, height: 5 }, freeShipping: true, estimatedDays: 3 },
    isActive: true,
    isFeatured: true,
    createdAt: '2023-09-01T12:00:00Z',
    updatedAt: '2024-01-12T09:15:00Z',
  },
  'Nested Config': {
    app: {
      name: 'MyApp',
      version: '2.1.0',
      environment: 'production',
      debug: false,
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      ssl: { enabled: true, certPath: '/etc/ssl/cert.pem', keyPath: '/etc/ssl/key.pem', minVersion: 'TLSv1.2' },
      cors: { origins: ['https://example.com', 'https://app.example.com'], methods: ['GET', 'POST', 'PUT', 'DELETE'], credentials: true },
      rateLimit: { windowMs: 900000, max: 100, message: 'Too many requests', headers: true },
    },
    database: {
      primary: { host: 'db-primary.example.com', port: 5432, name: 'myapp_prod', user: 'app_user', password: '***', pool: { min: 5, max: 20, idleTimeout: 30000 }, ssl: true },
      replica: { host: 'db-replica.example.com', port: 5432, name: 'myapp_prod', user: 'readonly_user', password: '***', pool: { min: 2, max: 10, idleTimeout: 30000 }, ssl: true },
      redis: { host: 'redis.example.com', port: 6379, password: '***', db: 0, keyPrefix: 'myapp:' },
    },
    logging: { level: 'info', format: 'json', outputs: ['stdout', 'file'], file: { path: '/var/log/myapp.log', maxSize: '50m', maxFiles: 10 } },
    features: { darkMode: true, betaFeatures: false, maintenance: false, registrationOpen: true },
  },
  'Array-heavy': {
    items: [
      { id: 1, name: 'Alpha', values: [1, 2, 3], tags: ['a', 'b'], active: true },
      { id: 2, name: 'Beta', values: [4, 5, 6], tags: ['c', 'd', 'e'], active: false },
    ],
    matrix: [[1, 2], [3, 4], [5, 6]],
    mixedArray: [1, 'two', true, null],
    objectList: [
      { key: 'x', nested: { a: 1, b: [10, 20] } },
      { key: 'y', nested: { a: 2, b: [30, 40] } },
    ],
    simpleArray: ['one', 'two', 'three'],
    numberArray: [1.5, 2.7, 3.14],
    boolArray: [true, false, true, true],
    nullableArray: [1, null, 3, null, 5],
    emptyArray: [],
    arrayOfObjects: [
      { id: 'a1', metadata: { created: '2024-01-01', score: 95.5, passed: true }, tags: ['important'] },
      { id: 'a2', metadata: { created: '2024-01-02', score: 87.3, passed: true }, tags: ['review'] },
    ],
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function toPascalCase(s: string): string {
  return s
    .replace(/[^a-zA-Z0-9]/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(capitalize)
    .join('');
}

function toCamelCase(s: string): string {
  const pascal = toPascalCase(s);
  return pascal.charAt(0).toLowerCase() + pascal.slice(1);
}

function isValidIdentifier(s: string): boolean {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(s);
}

function safeKey(key: string): string {
  return isValidIdentifier(key) ? key : `"${key}"`;
}

function indent(depth: number, spaces = 2): string {
  return ' '.repeat(depth * spaces);
}

// ─── JSON → TypeScript ───────────────────────────────────────────────────────

interface TypeDef {
  name: string;
  body: string;
}

function inferTSType(
  value: unknown,
  name: string,
  opts: Options,
  types: TypeDef[],
  depth: number
): string {
  if (value === null) {
    return opts.nullableVsOptional ? 'null' : 'null';
  }
  if (value === undefined) return 'undefined';
  if (Array.isArray(value)) {
    if (value.length === 0) return 'unknown[]';
    // Infer element type by merging
    const elemTypes = new Set(value.map((v) => inferTSType(v, name + 'Item', opts, types, depth)));
    if (elemTypes.size === 1) {
      const single = [...elemTypes][0];
      return single.endsWith('[]') || single.includes('|') ? `(${single})[]` : `${single}[]`;
    }
    return `(${[...elemTypes].join(' | ')})[]`;
  }
  if (typeof value === 'object') {
    const objName = toPascalCase(name);
    const inner = buildTSInterface(value as Record<string, unknown>, objName, opts, types, depth);
    types.push({ name: objName, body: inner });
    return objName;
  }
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return Number.isInteger(value) ? 'number' : 'number';
  if (typeof value === 'boolean') return 'boolean';
  return 'unknown';
}

function buildTSInterface(
  obj: Record<string, unknown>,
  name: string,
  opts: Options,
  types: TypeDef[],
  depth: number
): string {
  const keys = Object.keys(obj);
  if (keys.length === 0) return '{}';

  const readonly = opts.readonlyFields ? 'readonly ' : '';
  const optional = opts.optionalFields ? '?' : '';
  const lines: string[] = [];

  for (const key of keys) {
    const val = obj[key];
    const isNull = val === null;
    let typeStr = inferTSType(val, toPascalCase(key), opts, types, depth + 1);

    if (isNull && opts.nullableVsOptional) {
      // nullable field
    } else if (isNull) {
      typeStr = 'null';
    }

    let fieldOptional = optional;
    if (opts.nullableVsOptional && isNull) {
      fieldOptional = '?';
      typeStr = 'null';
    }

    const jsdoc = opts.includeJSDoc ? `${indent(depth + 1)}/** @type {${typeStr}} */\n` : '';
    const safe = safeKey(key);
    lines.push(`${jsdoc}${indent(depth + 1)}${readonly}${safe}${fieldOptional}: ${typeStr};`);
  }

  return `{\n${lines.join('\n')}\n${indent(depth)}}`;
}

function jsonToTypeScript(json: object, rootName: string, opts: Options): string {
  const types: TypeDef[] = [];
  const root = buildTSInterface(json as Record<string, unknown>, rootName, opts, types, 0);

  // root type is last pushed
  const rootTypeDef = types.pop();
  const parts: string[] = [];

  // Nested types (in reverse order they were pushed = deepest first, but we want outer first)
  // Actually types are pushed in order of encounter, which is fine
  for (const t of types) {
    const keyword = opts.exportType === 'interface' ? 'interface' : 'type';
    if (keyword === 'interface') {
      parts.push(`export interface ${t.name} ${t.body}`);
    } else {
      parts.push(`export type ${t.name} = ${t.body};`);
    }
    parts.push('');
  }

  // Root
  if (opts.exportType === 'interface') {
    parts.push(`export interface ${rootName} ${rootTypeDef ? rootTypeDef.body : root}`);
  } else {
    parts.push(`export type ${rootName} = ${rootTypeDef ? rootTypeDef.body : root};`);
  }

  return parts.join('\n');
}

// ─── JSON → Zod ──────────────────────────────────────────────────────────────

function inferZodType(
  value: unknown,
  name: string,
  types: TypeDef[],
  opts: Options
): string {
  if (value === null) return 'z.null()';
  if (value === undefined) return 'z.undefined()';
  if (Array.isArray(value)) {
    if (value.length === 0) return 'z.array(z.unknown())';
    const elemTypes = new Set(value.map((v) => inferZodType(v, name + 'Item', types, opts)));
    if (elemTypes.size === 1) {
      return `z.array(${[...elemTypes][0]})`;
    }
    return `z.array(z.union([${[...elemTypes].join(', ')}]))`;
  }
  if (typeof value === 'object') {
    const objName = toPascalCase(name);
    const inner = buildZodObject(value as Record<string, unknown>, objName, types, opts);
    types.push({ name: objName, body: inner });
    return objName;
  }
  if (typeof value === 'string') {
    // Check for common patterns
    if (/^\d{4}-\d{2}-\d{2}T/.test(value)) return 'z.string().datetime()';
    if (/^[^@]+@[^@]+\.[^@]+$/.test(value)) return 'z.string().email()';
    if (/^https?:\/\//.test(value)) return 'z.string().url()';
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value))
      return 'z.string().uuid()';
    return 'z.string()';
  }
  if (typeof value === 'number') return 'z.number()';
  if (typeof value === 'boolean') return 'z.boolean()';
  return 'z.unknown()';
}

function buildZodObject(
  obj: Record<string, unknown>,
  name: string,
  types: TypeDef[],
  opts: Options
): string {
  const keys = Object.keys(obj);
  if (keys.length === 0) return 'z.object({})';

  const lines: string[] = [];
  for (const key of keys) {
    const val = obj[key];
    let zodType = inferZodType(val, toPascalCase(key), types, opts);

    if (val === null && opts.nullableVsOptional) {
      zodType = 'z.null()';
    }

    const optional = opts.optionalFields || (opts.nullableVsOptional && val === null);
    if (optional) {
      zodType += '.optional()';
    }
    if (val === null && !opts.nullableVsOptional) {
      // already z.null()
    }

    const safe = safeKey(key);
    lines.push(`  ${safe}: ${zodType},`);
  }

  return `z.object({\n${lines.join('\n')}\n})`;
}

function jsonToZod(json: object, rootName: string, opts: Options): string {
  const types: TypeDef[] = [];
  const root = buildZodObject(json as Record<string, unknown>, rootName, types, opts);

  const rootDef = types.pop();
  const parts: string[] = [];

  for (const t of types) {
    parts.push(`export const ${t.name}Schema = ${t.body};`);
    parts.push(`export type ${t.name} = z.infer<typeof ${t.name}Schema>;`);
    parts.push('');
  }

  parts.push(`export const ${rootName}Schema = ${rootDef ? rootDef.body : root};`);
  parts.push(`export type ${rootName} = z.infer<typeof ${rootName}Schema>;`);

  return parts.join('\n');
}

// ─── JSON → Go Struct ────────────────────────────────────────────────────────

function toGoName(key: string): string {
  return toPascalCase(key);
}

function inferGoType(
  value: unknown,
  name: string,
  types: TypeDef[],
  depth: number
): string {
  if (value === null) return '*interface{}';
  if (value === undefined) return 'interface{}';
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]interface{}';
    const elemTypes = new Set(value.map((v) => inferGoType(v, name + 'Item', types, depth)));
    if (elemTypes.size === 1) {
      const single = [...elemTypes][0];
      if (single.startsWith('*')) return `[]${single}`;
      return `[]${single}`;
    }
    // Mixed types in array → []interface{}
    return '[]interface{}';
  }
  if (typeof value === 'object') {
    const structName = toPascalCase(name);
    const inner = buildGoStruct(value as Record<string, unknown>, structName, types, depth + 1);
    types.push({ name: structName, body: inner });
    return structName;
  }
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return 'float64';
  if (typeof value === 'boolean') return 'bool';
  return 'interface{}';
}

function buildGoStruct(
  obj: Record<string, unknown>,
  name: string,
  types: TypeDef[],
  depth: number
): string {
  const keys = Object.keys(obj);
  if (keys.length === 0) return '{}';

  const lines: string[] = [];
  for (const key of keys) {
    const val = obj[key];
    let goType = inferGoType(val, toPascalCase(key), types, depth + 1);
    const goName = toGoName(key);

    // For nullable fields, use pointer
    if (val === null) {
      if (!goType.startsWith('*')) goType = '*' + goType;
    } else if (typeof val === 'object' && !Array.isArray(val) && val !== null) {
      // Struct fields get pointer for nil-ability in Go
      // (only if not already a named struct type)
    }

    const jsonTag = `\`json:"${key},omitempty"\``;
    lines.push(`  ${goName} ${goType} ${jsonTag}`);
  }

  return `type ${name} struct {\n${lines.join('\n')}\n}`;
}

function jsonToGoStruct(json: object, rootName: string, _opts: Options): string {
  const types: TypeDef[] = [];
  buildGoStruct(json as Record<string, unknown>, rootName, types, 0);

  const rootDef = types.pop();
  const parts: string[] = ['package main', ''];

  for (const t of types) {
    parts.push(t.body);
    parts.push('');
  }

  if (rootDef) {
    parts.push(rootDef.body);
  }

  return parts.join('\n');
}

// ─── Syntax Highlighting ─────────────────────────────────────────────────────

function highlightTS(code: string): string {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Keywords
    .replace(/\b(export|interface|type|readonly|const|enum|extends|implements)\b/g, '<span class="syn-keyword">$1</span>')
    // Types
    .replace(/\b(string|number|boolean|null|undefined|unknown|any|never|void)\b/g, '<span class="syn-type">$1</span>')
    // Strings
    .replace(/("(?:[^"\\]|\\.)*")/g, '<span class="syn-string">$1</span>')
    // Comments
    .replace(/(\/\/.*$)/gm, '<span class="syn-comment">$1</span>')
    // Braces
    .replace(/([{}])/g, '<span class="syn-brace">$1</span>');
}

function highlightZod(code: string): string {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\b(export|const|type|typeof)\b/g, '<span class="syn-keyword">$1</span>')
    .replace(/\b(z)\b/g, '<span class="syn-type">$1</span>')
    .replace(/\.(object|string|number|boolean|null|array|union|optional|infer|datetime|email|url|uuid)\b/g, '.<span class="syn-annotation">$1</span>')
    .replace(/("(?:[^"\\]|\\.)*")/g, '<span class="syn-string">$1</span>')
    .replace(/([{}[\]()])/g, '<span class="syn-brace">$1</span>');
}

function highlightGo(code: string): string {
  return code
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\b(package|type|struct|func|var|const|import|return|if|else|for|range|switch|case|default|nil|true|false)\b/g, '<span class="syn-keyword">$1</span>')
    .replace(/\b(string|int|int32|int64|float32|float64|bool|byte|rune|error|interface)\b/g, '<span class="syn-type">$1</span>')
    .replace(/(`[^`]*`)/g, '<span class="syn-annotation">$1</span>')
    .replace(/(\/\/.*$)/gm, '<span class="syn-comment">$1</span>')
    .replace(/([{}])/g, '<span class="syn-brace">$1</span>');
}

// ─── Code Display Component ──────────────────────────────────────────────────

function CodeBlock({ code, highlight, lang }: { code: string; highlight: (c: string) => string; lang: string }) {
  const lines = code.split('\n');
  const highlighted = highlight(code).split('\n');
  const preRef = useRef<HTMLPreElement>(null);

  return (
    <div className="code-output relative overflow-auto max-h-[600px]">
      <pre ref={preRef} className="p-4">
        {highlighted.map((line, i) => (
          <div key={i} className="flex">
            <span className="line-number select-none pr-4 text-right w-10 inline-block text-forge-steel/50">
              {i + 1}
            </span>
            <span dangerouslySetInnerHTML={{ __html: line }} />
          </div>
        ))}
      </pre>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export default function Home() {
  const [jsonInput, setJsonInput] = useState<string>(JSON.stringify(EXAMPLES['API Response'], null, 2));
  const [parsedJson, setParsedJson] = useState<object | null>(null);
  const [error, setError] = useState<string>('');
  const [rootName, setRootName] = useState('RootType');
  const [activeTab, setActiveTab] = useState<TabKey>('typescript');
  const [copied, setCopied] = useState<TabKey | null>(null);
  const [options, setOptions] = useState<Options>({
    optionalFields: false,
    readonlyFields: false,
    exportType: 'interface',
    includeJSDoc: false,
    nullableVsOptional: true,
  });

  // Parse on mount and on input change
  useEffect(() => {
    try {
      const parsed = JSON.parse(jsonInput);
      if (typeof parsed !== 'object' || parsed === null) {
        setError('Input must be a JSON object or array');
        setParsedJson(null);
      } else {
        setParsedJson(parsed);
        setError('');
      }
    } catch (e: any) {
      setError(e.message);
      setParsedJson(null);
    }
  }, [jsonInput]);

  // Generate outputs
  const output = useMemo<OutputState>(() => {
    if (!parsedJson) return { typescript: '', zod: '', go: '' };
    try {
      const effectiveName = rootName.trim() || 'RootType';
      // For arrays at root, wrap in object
      const json = Array.isArray(parsedJson) ? { items: parsedJson } : parsedJson;
      return {
        typescript: jsonToTypeScript(json, effectiveName, options),
        zod: jsonToZod(json, effectiveName, options),
        go: jsonToGoStruct(json, effectiveName, options),
      };
    } catch {
      return { typescript: '// Error generating types', zod: '// Error generating schema', go: '// Error generating struct' };
    }
  }, [parsedJson, rootName, options]);

  const stats = useMemo(() => {
    if (!parsedJson) return { fields: 0, types: 0, size: 0 };
    const countFields = (obj: any): number => {
      if (typeof obj !== 'object' || obj === null) return 0;
      if (Array.isArray(obj)) return obj.length > 0 ? countFields(obj[0]) : 0;
      let count = 0;
      for (const val of Object.values(obj)) {
        count++;
        if (typeof val === 'object' && val !== null) count += countFields(val);
      }
      return count;
    };
    const countTypes = (code: string) => {
      const matches = code.match(/(?:interface|type|struct)\s+\w+/g);
      return matches ? matches.length : 0;
    };
    return {
      fields: countFields(parsedJson),
      types: Math.max(countTypes(output.typescript), countTypes(output.zod), countTypes(output.go)),
      size: new Blob([JSON.stringify(output)]).size,
    };
  }, [parsedJson, output]);

  const handleFormat = useCallback(() => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(JSON.stringify(parsed, null, 2));
      setError('');
    } catch {
      setError('Cannot format: invalid JSON');
    }
  }, [jsonInput]);

  const handleCopy = useCallback((tab: TabKey) => {
    const text = tab === 'all'
      ? `// TypeScript\n${output.typescript}\n\n// Zod\n${output.zod}\n\n// Go\n${output.go}`
      : output[tab as keyof OutputState];
    navigator.clipboard.writeText(text);
    setCopied(tab);
    setTimeout(() => setCopied(null), 2000);
  }, [output]);

  const handleDownload = useCallback((tab: TabKey) => {
    const extensions: Record<string, string> = { typescript: '.ts', zod: '.ts', go: '.go', all: '.txt' };
    const text = tab === 'all'
      ? `// TypeScript\n${output.typescript}\n\n// Zod\n${output.zod}\n\n// Go\n${output.go}`
      : output[tab as keyof OutputState];
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${rootName || 'types'}${extensions[tab]}`;
    a.click();
    URL.revokeObjectURL(url);
  }, [output, rootName]);

  const handlePaste = useCallback(async () => {
    try {
      const text = await navigator.clipboard.readText();
      setJsonInput(text);
    } catch {
      setError('Cannot access clipboard');
    }
  }, []);

  const loadExample = useCallback((name: string) => {
    const ex = EXAMPLES[name];
    if (ex) {
      setJsonInput(JSON.stringify(ex, null, 2));
      setError('');
    }
  }, []);

  const toggleOption = useCallback((key: keyof Options) => {
    setOptions((prev) => {
      if (key === 'exportType') {
        return { ...prev, exportType: prev.exportType === 'interface' ? 'type' : 'interface' };
      }
      return { ...prev, [key]: !prev[key] };
    });
  }, []);

  const currentCode = activeTab === 'all'
    ? `// ─── TypeScript ───────────────────────────\n${output.typescript}\n\n// ─── Zod Schema ────────────────────────────\n${output.zod}\n\n// ─── Go Struct ─────────────────────────────\n${output.go}`
    : output[activeTab];

  const currentHighlight = activeTab === 'go' ? highlightGo : activeTab === 'zod' ? highlightZod : highlightTS;

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8">
      {/* Header */}
      <header className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="text-4xl">🔨</div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight">
            <span className="bg-gradient-to-r from-forge-accent via-cyan-300 to-forge-ember bg-clip-text text-transparent">
              JSON Schema Forge
            </span>
          </h1>
          <div className="text-4xl ember-glow">🔥</div>
        </div>
        <p className="text-forge-steel text-lg">
          Forge TypeScript interfaces, Zod schemas & Go structs from JSON
        </p>
        <p className="text-forge-steel/60 text-sm mt-1">
          100% client-side — your data never leaves the browser
        </p>
      </header>

      {/* Main Layout */}
      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Input */}
        <div className="space-y-4">
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-forge-accent flex items-center gap-2">
                <span>📝</span> JSON Input
              </h2>
              <div className="flex gap-2">
                <button onClick={handlePaste} className="btn-steel text-xs px-3 py-1.5">
                  📋 Paste
                </button>
                <button onClick={handleFormat} className="btn-steel text-xs px-3 py-1.5">
                  ✨ Format
                </button>
              </div>
            </div>
            <textarea
              className="json-input w-full rounded-lg p-4"
              style={{ minHeight: '400px' }}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              spellCheck={false}
              placeholder="Paste your JSON here..."
            />
            {error && (
              <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm font-mono">
                ❌ {error}
              </div>
            )}
          </div>

          {/* Examples */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-forge-steel mb-3">Load Example</h3>
            <div className="flex flex-wrap gap-2">
              {Object.keys(EXAMPLES).map((name) => (
                <button
                  key={name}
                  onClick={() => loadExample(name)}
                  className="btn-steel text-xs px-3 py-1.5"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Root Name */}
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-forge-steel mb-3">Configuration</h3>
            <div className="mb-4">
              <label className="block text-xs text-forge-steel/80 mb-1">Root Type Name</label>
              <input
                type="text"
                value={rootName}
                onChange={(e) => setRootName(e.target.value)}
                className="w-full bg-[#0d1117] border border-forge-border rounded-lg px-3 py-2 text-sm font-mono text-forge-accent focus:outline-none focus:border-forge-accent"
                placeholder="RootType"
              />
            </div>
            <div className="space-y-2">
              {[
                { key: 'optionalFields' as const, label: 'Optional fields (?)', desc: 'Make all fields optional' },
                { key: 'readonlyFields' as const, label: 'Readonly fields', desc: 'Add readonly modifier' },
                { key: 'exportType' as const, label: `Use ${options.exportType === 'interface' ? 'type' : 'interface'}`, desc: options.exportType === 'interface' ? 'Currently: interface' : 'Currently: type alias' },
                { key: 'includeJSDoc' as const, label: 'JSDoc comments', desc: 'Include @type annotations' },
                { key: 'nullableVsOptional' as const, label: 'Nullable → optional', desc: 'Treat null fields as optional' },
              ].map(({ key, label, desc }) => (
                <label key={key} className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="checkbox"
                    checked={key === 'exportType' ? options.exportType === 'type' : options[key]}
                    onChange={() => toggleOption(key)}
                    className="w-4 h-4 rounded"
                  />
                  <div>
                    <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{label}</span>
                    <span className="text-xs text-forge-steel/60 ml-2">({desc})</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column - Output */}
        <div className="space-y-4">
          <div className="glass-card overflow-hidden">
            {/* Tab Bar */}
            <div className="flex border-b border-forge-border">
              {(['typescript', 'zod', 'go', 'all'] as TabKey[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
                    activeTab === tab ? 'tab-active' : 'tab-inactive'
                  }`}
                >
                  {tab === 'typescript' && '📘 TypeScript'}
                  {tab === 'zod' && '📗 Zod'}
                  {tab === 'go' && '📕 Go Struct'}
                  {tab === 'all' && '📚 All Three'}
                </button>
              ))}
            </div>

            {/* Action Bar */}
            <div className="flex items-center justify-between px-4 py-2 bg-[#0d1117]/50 border-b border-forge-border/50">
              <div className="flex items-center gap-3">
                <span className="stats-badge">📊 {stats.fields} fields</span>
                <span className="stats-badge">📦 {stats.types} types</span>
                <span className="stats-badge">💾 {(stats.size / 1024).toFixed(1)} KB</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleCopy(activeTab)}
                  className="btn-forge text-xs px-3 py-1.5"
                >
                  {copied === activeTab ? '✅ Copied!' : '📋 Copy'}
                </button>
                <button
                  onClick={() => handleDownload(activeTab)}
                  className="btn-ember text-xs px-3 py-1.5"
                >
                  ⬇️ Download
                </button>
              </div>
            </div>

            {/* Code Output */}
            <div className="p-4">
              {!parsedJson ? (
                <div className="flex items-center justify-center h-[400px] text-forge-steel/50">
                  <div className="text-center">
                    <div className="text-5xl mb-4">⚒️</div>
                    <p>Enter valid JSON to forge your types</p>
                  </div>
                </div>
              ) : (
                <CodeBlock code={currentCode} highlight={currentHighlight} lang={activeTab} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center mt-12 mb-8 text-forge-steel/40 text-sm">
        <p>JSON Schema Forge — Built with Next.js & Tailwind CSS</p>
        <p className="mt-1">All conversions happen in your browser. No data is sent to any server.</p>
      </footer>
    </div>
  );
}
