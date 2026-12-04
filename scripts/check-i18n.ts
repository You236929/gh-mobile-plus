import { readdir, readFile } from "node:fs/promises";

const MESSAGES = new URL("../src/i18n/messages/", import.meta.url);
const REFERENCE = "en";
const LANGUAGES = ["en", "ja", "zh-Hans", "zh-Hant"] as const;

function placeholders(message: string): string {
  return [...new Set([...message.matchAll(/\{(\w+)\}/g)].map((match) => match[1]))]
    .sort()
    .join(",");
}

export function compareCatalogs(
  reference: Record<string, string>,
  target: Record<string, string>,
  referenceLanguage = REFERENCE,
  targetLanguage = "ja",
): string[] {
  const problems: string[] = [];
  for (const key of new Set([...Object.keys(reference), ...Object.keys(target)])) {
    const source = reference[key];
    const translated = target[key];
    if (source === undefined) problems.push(`${referenceLanguage}: missing key "${key}"`);
    else if (!source.trim()) problems.push(`${referenceLanguage}: empty value for "${key}"`);
    if (translated === undefined) problems.push(`${targetLanguage}: missing key "${key}"`);
    else if (!translated.trim()) problems.push(`${targetLanguage}: empty value for "${key}"`);
    if (
      source !== undefined &&
      translated !== undefined &&
      placeholders(source) !== placeholders(translated)
    ) {
      problems.push(
        `Placeholder mismatch for "${key}": ${referenceLanguage}={${placeholders(source)}} ${targetLanguage}={${placeholders(translated)}}`,
      );
    }
  }
  return problems;
}

export function compareNamespaces(
  reference: readonly string[],
  target: readonly string[],
  referenceLanguage = REFERENCE,
  targetLanguage = "ja",
): string[] {
  return [
    ...reference
      .filter((name) => !target.includes(name))
      .map((name) => `${targetLanguage}: missing ${name}`),
    ...target
      .filter((name) => !reference.includes(name))
      .map((name) => `${referenceLanguage}: missing ${name}`),
  ];
}

async function readNamespaces(language: string): Promise<string[]> {
  const files = await readdir(new URL(`${language}/`, MESSAGES));
  return files.filter((file) => file.endsWith(".json")).sort();
}

async function readCatalog(
  language: string,
  files: readonly string[],
): Promise<Record<string, string>> {
  const messages: Record<string, string> = {};
  for (const file of files) {
    const namespace = file.replace(/\.json$/, "");
    const catalog: unknown = JSON.parse(
      await readFile(new URL(`${language}/${file}`, MESSAGES), "utf8"),
    );
    if (typeof catalog !== "object" || catalog === null || Array.isArray(catalog)) {
      throw new Error(`${language}/${file}: expected an object of messages`);
    }
    for (const [key, message] of Object.entries(catalog)) {
      if (typeof message !== "string") {
        throw new Error(`${language}/${file}: "${key}" must be a string`);
      }
      messages[`${namespace}.${key}`] = message;
    }
  }
  return messages;
}

if (import.meta.main) {
  const referenceFiles = await readNamespaces(REFERENCE);
  const reference = await readCatalog(REFERENCE, referenceFiles);
  const problems: string[] = [];
  for (const language of LANGUAGES) {
    const files = await readNamespaces(language);
    problems.push(...compareNamespaces(referenceFiles, files, REFERENCE, language));
    if (language === REFERENCE) continue;
    problems.push(
      ...compareCatalogs(reference, await readCatalog(language, files), REFERENCE, language),
    );
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exitCode = 1;
  } else {
    console.log(
      `i18n: ${String(Object.keys(reference).length)} messages × ${String(LANGUAGES.length)} languages in ${String(referenceFiles.length)} namespaces`,
    );
  }
}
