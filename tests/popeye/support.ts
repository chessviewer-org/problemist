import type { ProblemFields } from '../../src/popeye/problem/fields.ts';

export const emptyMetadata = {
  author: '',
  title: '',
  origin: '',
  remark: '',
  twin: ''
};

export const problem = (extra: Partial<ProblemFields> = {}): ProblemFields => ({
  stipulation: '',
  structured: false,
  conditions: '',
  options: '',
  metadata: emptyMetadata,
  ...extra
});
