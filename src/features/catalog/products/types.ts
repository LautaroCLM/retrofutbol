export type ProductFormState = {
  error: string | null;
  fieldErrors: Record<string, string>;
  /** Texto de lo último enviado, para no perder lo escrito si hay errores. */
  values: Record<string, string>;
};

export type StockFormState = { error: string | null; done: boolean };
