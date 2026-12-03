const ACTION_VERBS = new Set([
  'accept', 'activate', 'add', 'adjust', 'allocate', 'analyze', 'apply', 'approve',
  'archive', 'assign', 'attach', 'audit', 'authenticate', 'authorize', 'book',
  'browse', 'build', 'calculate', 'cancel', 'capture', 'categorize', 'change',
  'check', 'claim', 'classify', 'clear', 'close', 'collect', 'compare',
  'complete', 'compute', 'confirm', 'connect', 'convert', 'copy', 'create',
  'customize', 'deactivate', 'decline', 'define', 'delete', 'deliver', 'deploy',
  'detect', 'disable', 'disconnect', 'dismiss', 'display', 'download', 'draft',
  'duplicate', 'edit', 'enable', 'encrypt', 'enroll', 'enter', 'escalate',
  'estimate', 'evaluate', 'execute', 'export', 'extend', 'fetch', 'filter',
  'finalize', 'flag', 'follow', 'format', 'forward', 'generate', 'grant',
  'group', 'handle', 'hide', 'import', 'index', 'initialize', 'inspect',
  'install', 'integrate', 'invite', 'issue', 'link', 'list', 'load', 'lock',
  'log', 'login', 'logout', 'manage', 'map', 'mark', 'merge', 'migrate',
  'modify', 'monitor', 'move', 'navigate', 'notify', 'open', 'order',
  'organize', 'override', 'parse', 'pay', 'perform', 'pin', 'plan', 'post',
  'preview', 'print', 'prioritize', 'process', 'publish', 'purchase', 'query',
  'rate', 'read', 'receive', 'record', 'recover', 'redirect', 'refresh',
  'refund', 'register', 'reject', 'release', 'remove', 'rename', 'renew',
  'reorder', 'reply', 'report', 'request', 'reset', 'resolve', 'restore',
  'retrieve', 'review', 'revoke', 'run', 'save', 'scan', 'schedule', 'score',
  'search', 'select', 'send', 'set', 'share', 'sign', 'skip', 'sort',
  'start', 'stop', 'submit', 'subscribe', 'summarize', 'suspend', 'sync',
  'tag', 'test', 'track', 'transfer', 'trigger', 'triage', 'unassign',
  'unlock', 'unsubscribe', 'update', 'upgrade', 'upload', 'validate', 'verify',
  'view', 'vote', 'withdraw', 'write',
]);

const NON_VERB_SUBJECTS = new Set([
  'user', 'users', 'admin', 'admins', 'customer', 'customers', 'client',
  'clients', 'system', 'app', 'application', 'the', 'a', 'an', 'student',
  'developer', 'manager', 'ability', 'feature', 'page', 'screen', 'button',
]);

export interface UseCaseValidationResult {
  status: 'empty' | 'valid' | 'warning';
  message: string;
}

export function validateUseCaseName(rawName: string): UseCaseValidationResult {
  const trimmed = rawName.trim();
  if (!trimmed) {
    return {
      status: 'empty',
      message: 'Enter a Verb + Object name (e.g., "Create Project").',
    };
  }

  const words = trimmed.split(/\s+/).filter(Boolean);
  const firstWord = words[0]?.toLowerCase().replace(/[^a-z]/g, '') ?? '';

  if (NON_VERB_SUBJECTS.has(firstWord)) {
    return {
      status: 'warning',
      message: `Avoid starting with "${words[0]}". Start with an action verb (e.g., "Create ${words.slice(1).join(' ') || 'Item'}").`,
    };
  }

  if (words.length < 2) {
    return {
      status: 'warning',
      message: 'Use Case should follow Verb + Object (missing target object).',
    };
  }

  if (!ACTION_VERBS.has(firstWord)) {
    return {
      status: 'warning',
      message: `"${words[0]}" may not be a standard action verb. Try e.g. Create, View, Update, Verify, Export.`,
    };
  }

  if (words.length > 6 || trimmed.length > 48) {
    return {
      status: 'warning',
      message: 'Use Case name is overly long; keep it concise (2–5 words).',
    };
  }

  return {
    status: 'valid',
    message: 'Follows Verb + Object convention.',
  };
}
