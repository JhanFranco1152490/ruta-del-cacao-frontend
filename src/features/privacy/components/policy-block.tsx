import type { PolicyBlock } from '../policy-content';

export function PolicyBlockView({ block }: { block: PolicyBlock }) {
  if (block.kind === 'list') {
    return (
      <ul className="list-disc space-y-1 pl-5">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  if (block.kind === 'table') return <PolicyTable {...block} />;
  return (
    <p>
      {block.label && <strong>{block.label}: </strong>}
      {block.text && <span>{block.text}</span>}
    </p>
  );
}

// En un celular las columnas no caben: cada fila se vuelve una tarjeta y cada celda lleva delante
// el nombre de su columna, que en pantallas anchas ya está en los títulos.
function PolicyTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: string[][];
}) {
  return (
    <table className="w-full border-collapse text-left text-sm max-md:block">
      <thead className="max-md:sr-only">
        <tr>
          {columns.map((column) => (
            <th key={column} className="border-b-2 p-2 align-bottom">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="max-md:block">
        {rows.map((row) => (
          <tr
            key={row[0]}
            className="max-md:mb-2 max-md:block max-md:rounded-lg max-md:border max-md:p-3"
          >
            {row.map((cell, index) => (
              <td
                key={columns[index]}
                className="border-b p-2 align-top max-md:block max-md:border-0 max-md:p-0 max-md:not-first:mt-1.5"
              >
                <span
                  data-column=""
                  className="block text-xs font-bold text-muted-foreground md:hidden"
                >
                  {columns[index]}
                </span>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
