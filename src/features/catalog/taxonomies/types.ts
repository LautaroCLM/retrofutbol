export type SaveState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  values: Record<string, string>;
};
