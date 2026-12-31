const icon = (...d: string[]) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d.map((p) => <path key={p} d={p} />)}
  </svg>
);
export const Down = icon("m6 9 6 6 6-6");
export const Max = icon("M15 3h6v6", "m21 3-7 7", "m3 21 7-7", "M9 21H3v-6");
export const Min = icon("m14 10 7-7", "M20 10h-6V4", "m3 21 7-7", "M4 14h6v6");
