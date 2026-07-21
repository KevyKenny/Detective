export function mapDocument<T extends { _id?: { toString(): string }; toObject?: () => Record<string, unknown> }>(
  doc: T,
): Record<string, unknown> {
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  const { _id, ...rest } = obj as Record<string, unknown> & { _id?: { toString(): string } };
  return { ...rest, id: _id?.toString() ?? '' };
}

export function mapDocuments<T extends { _id?: { toString(): string }; toObject?: () => Record<string, unknown> }>(
  docs: T[],
): Record<string, unknown>[] {
  return docs.map(mapDocument);
}
