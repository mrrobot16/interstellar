export type Signal = "DOT" | "DASH" | "SPACE";

export type TimedSignal = {
  s: Signal;
  ms: number;
};

export type EncodeResult = {
  message: string;
  signals: TimedSignal[];
};