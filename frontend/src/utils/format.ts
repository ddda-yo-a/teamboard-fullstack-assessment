export function formatDate(value: string | undefined): string {
  if (!value) {
    return 'No date';
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

export function toDateInputValue(value: string | undefined): string {
  if (!value) {
    return '';
  }

  return value.slice(0, 10);
}

export function toOptionalIsoDate(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  return new Date(`${value}T00:00:00.000Z`).toISOString();
}
