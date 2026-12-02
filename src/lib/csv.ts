/** UTF-8 BOM keeps Arabic legible when the CSV is opened in Excel. */
export function downloadCsv(filename: string, rows: (string | number)[][]): void {
  const escaped = rows.map((row) =>
    row
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(','),
  );
  const blob = new Blob([`\uFEFF${escaped.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
