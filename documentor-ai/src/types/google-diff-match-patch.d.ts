// src/types/google-diff-match-patch.d.ts

declare module "google-diff-match-patch" {
    const diffMatchPatch: () => {
      diff_main: (text1: string, text2: string) => Array<[number, string]>;
      diff_cleanupSemantic: (diffs: Array<[number, string]>) => void;
    };
  
    export const DIFF_INSERT: number;
    export const DIFF_DELETE: number;
    export const DIFF_EQUAL: number;
  
    export default diffMatchPatch;
  }