export default function OniMask({size=24}:{size?:number}) {
  return <svg aria-hidden="true" viewBox="0 0 64 64" width={size} height={size} fill="currentColor">
    {[false,true].map(flip=><g key={String(flip)} transform={flip?'translate(64) scale(-1 1)':undefined}>
      <path d="M5 1Q4 11 11 20Q15 22 18 15Q10 10 5 1Z"/>
      <path fillRule="evenodd" d="M32 8C26 8 24 13 20 14Q17 24 10 22L9 26Q1 21 7 36L11 42Q10 46 18 54L23 60Q25 63 32 63V56L22 55L16 42Q16 37 22 39L32 42V36Q30 36 27 33Q25 30 21 34L23 31Q26 28 29 32L32 34V29L29 27Q33 24 28 19Q31 20 32 22Z
      M13 22Q16 27 28 27Q27 32 20 31Q12 30 15 25Z
      M12 32Q12 39 20 35Q13 41 17 48Q12 45 13 39L10 37Z"/>
      <circle cx="21" cy="28" r="1.9"/>
      <path d="M32 56V59L22 56L16 44Q17 39 21 42L23 50L25 43L27 46L29 44L30 46L32 45V51L29 50L27 52L25 50L24 54L20 46L23 55Z"/>
      <path d="M32 38Q27 38 24 35Q21 34 19 38L25 38Q29 41 32 40Z"/>
    </g>)}
  </svg>
}
