export type ReleaseFields = {project: string; update: string; result: string; limit: string; source: string};
export const example: ReleaseFields;
export function validSource(value: string): boolean;
export function buildDraft(fields: ReleaseFields, channel: 'x'|'discord'): string;
export function warningPhrases(text:string): string[];
