export type JsonLdObject = Record<string, unknown>;
export type JsonLdData = JsonLdObject | ReadonlyArray<JsonLdObject>;

export interface JsonLdProps {
  data: JsonLdData | null | undefined;
  id?: string;
}

export function serializeJsonLd(data: JsonLdData): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export function JsonLd({ data, id }: JsonLdProps) {
  if (!data) {
    return null;
  }

  if (Array.isArray(data)) {
    if (data.length === 0) {
      return null;
    }
  } else if (Object.keys(data).length === 0) {
    return null;
  }

  const serialized = serializeJsonLd(data);
  if (serialized === "{}") {
    return null;
  }

  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serialized }}
    />
  );
}
