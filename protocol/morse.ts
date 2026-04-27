export const MORSE_MAP: Record<string, string> = {
    "0": "—————",
    "1": "•————",
    "2": "••———",
    "3": "•••——",
    "4": "••••—",
    "5": "•••••",
    "6": "—••••",
    "7": "——•••",
    "8": "———••",
    "9": "————•",
    ".": "•—•—•—",
    ",": "——••——",
    " ": " ",
  };
  
  export function normalizeMessage(message: string) {
    return message.toUpperCase();
  }