import { useCallback } from "react";

export function useFormatLabel() {
  // Converts snake_case → Title Case
  const snakeToTitle = useCallback((str: string): string => {
    if (!str) return "";
    return str
      .replace(/_/g, " ")
      .replace(
        /\w\S*/g,
        (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
      );
  }, []);

  // Converts snake_case → Sentence case
  const snakeToSentence = useCallback((str: string): string => {
    if (!str) return "";
    const s = str.replace(/_/g, " ");
    return s.charAt(0).toUpperCase() + s.slice(1);
  }, []);

  return { snakeToTitle, snakeToSentence };
}
