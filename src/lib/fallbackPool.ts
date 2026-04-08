/** Local narrative buffer when the Oracle handshake fails or times out. */
export const FALLBACK_POOL = [
  "the blue light from the monitor is burning into your retinas as the clock passes 3 am. a critical error in the logic is buried somewhere in the rows of data, compromising the entire model. you have to find the mistake before the system locks you out for the night.",
  "the smell of stale coffee and industrial cleaner is the only thing keeping you awake. your eyes are twitching, but the final deliverable is still three sections short of the required standard. you can add another hour at the desk or risk a measurable hit to performance metrics.",
  "the street outside is empty and slick with rain as you head to a high-stakes meeting. you practice your elevator pitch in the reflection of the glass buildings, checking your professional attire for the tenth time. every conversation today is a calculated transaction for your long-term prestige.",
  "the transit car is filled with people in identical suits and identical states of exhaustion. you are audit-checking a complex model on your lap while the car rattles toward the city center. your standing in the hierarchy depends on this presentation being mathematically flawless by the morning.",
  "a crowded room of ambitious strangers is watching your every movement with clinical interest. you have thirty seconds to deliver a pitch that sounds both innovative and undeniably profitable. every handshake feels like a test of your long-term market value.",
  "the keyboard is clicking at a rhythmic, frantic pace that echoes in the otherwise silent room. you are obsessing over the alignment of every single element on the screen to ensure pixel-perfect presentation. even a minor formatting error is an admission of low-iq output.",
  "your third cup of caffeine is stone-cold and tastes like burnt copper. the data on the terminal is moving too fast for your tired mind to process effectively at this hour. you need to focus immediately or your contribution level will suffer a permanent decline.",
  "your inbox is a graveyard of urgent requests, red-flagged emails, and missed meeting invites. everyone wants a piece of your time, but your internal energy reserves are almost entirely depleted. managing this information flow is becoming its own full-time crisis.",
  "the silence of the workspace is more intimidating than the loudest social event in the city. you can feel the eyes of your competition watching your screen from across the room at all times. staying ahead of the curve requires a level of output that feels increasingly unsustainable.",
  "the terminal is flickering with a series of complex, high-stakes system updates and data feeds. you are questioning if the prestige is worth the physical toll this path is taking on your health. the choice to continue is a choice to ignore the flashing red warning signs of burnout.",
] as const;

export function pickRandomFallbackDescription(): string {
  return FALLBACK_POOL[Math.floor(Math.random() * FALLBACK_POOL.length)];
}
