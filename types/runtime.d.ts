/**
 * The globals shared/ may use besides plain JavaScript: the ones browsers,
 * Node and React Native all have. tsconfig.shared.json checks shared/ against
 * these alone, so nothing there reaches for the DOM or for Node.
 */
declare function setTimeout(callback: () => void, ms?: number): number;
declare function clearTimeout(id: number | undefined): void;
declare function setInterval(callback: () => void, ms?: number): number;
declare function clearInterval(id: number | undefined): void;
