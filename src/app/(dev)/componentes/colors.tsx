const SWATCHES = [
  ["Tinta", "--ink-900", "Cartel, riel, texto"],
  ["Azulejo", "--cream-100", "Pared, fondo general"],
  ["Esmalte", "--cream-50", "Etiqueta, campos"],
  ["Azul profundo", "--blue-700", "Solo acción y selección"],
  ["Azul TRF", "--blue-500", "Firma: armarios, monograma"],
  ["Texto secundario", "--ink-500", "5,9:1 sobre azulejo"],
  ["Borde de control", "--ink-400", "3:1 o más"],
  ["Peligro", "--red-700", "Errores y cancelado"],
] as const;

export function Colors() {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {SWATCHES.map(([name, token, use]) => (
        <li key={token}>
          <span
            className="block h-16 rounded-chapa border border-border-subtle"
            style={{ background: `var(${token})` }}
          />
          <p className="mt-2 font-bold">{name}</p>
          <p className="text-[13px] text-muted">
            <code>{token}</code>. {use}
          </p>
        </li>
      ))}
    </ul>
  );
}
