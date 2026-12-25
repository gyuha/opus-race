/** C6의 판정 규칙. */
export interface Answer {
  city: string;
  confidence: number;
  evidence: string;
  defects: { description: string; severity: 'severe' | 'minor' }[];
}
/** 답이 없으면 AI 호출이 실패한 것이다. */
export interface Judged { file: string; answer: Answer | null; error?: string }

export const MIN_TOKYO = 8;
const TOKYO = /tokyo|tōkyō|東京|도쿄|渋谷|시부야|shibuya|shinjuku|harajuku|omotesand|aoyama|ginza|akihabara|ikebukuro|roppongi|asakusa|ueno|shimbashi|shinbashi/i;

/** 도시 하나를 물었으므로 여러 도시를 늘어놓은 답은 세지 않는다. */
export const isTokyo = (city: string) => TOKYO.test(city) && !/\bor\b|\/|\bnot\b/i.test(city);

export function verdict(results: Judged[]) {
  const images = results.map(({ file, answer, error }) => {
    const severe = answer?.defects.filter((d) => d.severity === 'severe').map((d) => d.description) ?? [];
    const reasons = [
      ...(answer ? [] : [`AI 호출 실패: ${error}`]),
      ...(answer && !isTokyo(answer.city) ? [`도쿄가 아니라고 답함: ${answer.city}`] : []),
      ...severe.map((d) => `심각 결함: ${d}`),
    ];
    return { file, tokyo: !!answer && isTokyo(answer.city), severe: severe.length, failed: !answer, reasons };
  });
  const tokyo = images.filter((i) => i.tokyo).length;
  const severe = images.reduce((sum, i) => sum + i.severe, 0);
  const failed = images.filter((i) => i.failed).length;
  const failures = [
    ...(tokyo < MIN_TOKYO ? [`도쿄 응답 ${tokyo}장 < ${MIN_TOKYO}장`] : []),
    ...(severe ? [`심각 결함 ${severe}건`] : []),
    ...(failed ? [`AI 호출 실패 ${failed}건`] : []),
  ];
  return { pass: failures.length === 0, tokyo, severe, failed, total: images.length, failures, images };
}
