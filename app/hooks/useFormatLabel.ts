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

  // Converts Title Case / Sentence case → snake_case
  const titleToSnake = useCallback((str: string): string => {
    if (!str) return "";
    return str
      .trim()
      .replace(/\s+/g, "_")      // replace spaces with underscores
      .replace(/([a-z])([A-Z])/g, "$1_$2") // handle camel-like words
      .toLowerCase();
  }, []);

  return { snakeToTitle, snakeToSentence, titleToSnake };
}
