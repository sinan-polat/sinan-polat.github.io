// Ottekantede stjerner og et spidsbuet felt til suraens titel.
const repeat = (n, fn) => Array.from({length:n}, (_,i)=>fn(i)).join('');
const flower = `<g fill="none" stroke="currentColor">
${repeat(8,i=>`<path transform="rotate(${i*45})" d="M0 -39 L9 -22 L0 -10 L-9 -22 Z M0 -39 L15 -36 L16 -16 L36 -15 L39 0"/>`)}
<circle r="7" fill="currentColor"/></g>`;
// Graverede ottebladede blomster og slyngplanter langs den mauriske bue.
const bloom = `<g stroke="#eac17a" stroke-width=".85">
${repeat(8,i=>`<g transform="rotate(${i*45})"><path fill="#156651" d="M0 -29 Q14 -17 0 -4 Q-14 -17 0 -29Z"/><path fill="#edc47a" d="M0 -21 Q5 -14 0 -8 Q-5 -14 0 -21Z"/></g>`)}
<circle r="6" fill="#832f22"/><circle r="2" fill="#ffe5ae"/></g>`;
const vine = `<g stroke="#c89d58" stroke-width=".85">
<path d="M0 0C23 5 41 4 41 24C41 45 9 44 14 25Q18 14 28 21M3 0 Q33 -14 51 3"/>
<path fill="#b9a767" d="M6 1Q18 4 24 11Q10 10 6 1M38 15Q37 6 49 6Q45 13 38 15M36 35Q48 33 49 24Q39 25 36 35"/>
<g transform="translate(25 27) scale(.31)">${bloom}</g></g>`;
const curve = 'M62 472V340C6 210 97 117 181 89Q225 74 240 47Q255 74 299 89C383 117 474 210 418 340V472Z';
export const arch = `<svg class="mihrab" viewBox="0 0 480 530" aria-hidden="true" fill="none" stroke="currentColor">
<defs>
<g id="petal">${bloom}</g><g id="leaf">${vine}</g>
<linearGradient id="foil" x2="1" y2="1"><stop stop-color="#b07c38"/><stop offset=".32" stop-color="#f8dfa0"/><stop offset=".64" stop-color="#b0894b"/><stop offset="1" stop-color="#ffdf92"/></linearGradient>
<radialGradient id="jade" cy=".35" r=".72"><stop stop-color="#166349"/><stop offset="1" stop-color="#042e24"/></radialGradient>
<pattern id="tile" width="60" height="60" patternUnits="userSpaceOnUse"><g transform="translate(30 30) scale(.76)" stroke-width="1">${flower}</g></pattern>
<path id="arch" pathLength="1" d="${curve}"/>
</defs>
<rect x="11" y="9" width="458" height="512" fill="#05281f" stroke="url(#foil)" stroke-width="2"/>
<rect x="17" y="15" width="446" height="500" fill="#0c4938"/>
<rect class="tiles" x="18" y="16" width="444" height="498" fill="url(#tile)" opacity=".42"/>
<rect x="31" y="29" width="418" height="472" fill="#052e25" stroke="url(#foil)" stroke-width="2"/>
${[0,1].map(i=>`<g transform="${i?'translate(480 0) scale(-1 1)':''}">
<path d="M37 200Q71 108 166 82Q197 69 214 36H37Z" fill="#10523f"/>
<g transform="translate(93 88) scale(1.47)"><use href="#petal"/></g>
${[[40,40,0],[88,40,0],[137,40,0],[40,132,0],[43,86,0],[58,120,-24],[125,72,-20]].map(([x,y,a])=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(.83)"><use href="#leaf"/></g>`).join('')}
${repeat(3,j=>`<g transform="translate(37 ${348+j*43}) scale(.46 1)"><use href="#leaf"/></g>`)}
<path d="M39 340H77L70 351H44ZM39 472H77L70 461H44Z" fill="#bf9759"/>
<path d="M48 352V460M54 352V460M60 352V460M66 352V460"/>
</g>`).join('')}
<use href="#arch" fill="url(#jade)" stroke="url(#foil)" stroke-width="5"/>
<use class="draw" href="#arch" transform="translate(12 17) scale(.95 .949)" stroke-width="1.25"/>
<use href="#arch" transform="translate(16 25) scale(.933 .925)" opacity=".65"/>
<g transform="translate(240 145)"><use href="#petal"/></g>
<path d="M240 78V113 M126 419H219L227 411L235 419L227 427L219 419 M354 419H261L253 411L245 419L253 427L261 419"/>
<path fill="#ffdb86" d="M240 414l5 5 -5 5 -5 -5Z"/>
${repeat(16,j=>`<g transform="translate(${45+j*26} 487) scale(.4)"><use href="#petal"/></g>`)}
${[[22,20],[458,20],[22,510],[458,510]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(.65)"><use href="#petal"/></g>`).join('')}
</svg>`;
// Fladedækkende mønster bag alle skærme. Glider langsomt diagonalt.
export const pattern = `<svg class="pattern" aria-hidden="true"><defs>
<pattern id="bgtile" width="96" height="96" patternUnits="userSpaceOnUse">
<g transform="translate(48 48) scale(.86)" stroke-width="1.1">${flower}</g>
${[[0,0],[96,0],[0,96],[96,96]].map(([x,y])=>`<g transform="translate(${x} ${y}) scale(.42)" stroke-width="2.2">${flower}</g>`).join('')}
<path d="M48 14 L48 0 M48 82 L48 96 M14 48 L0 48 M82 48 L96 48" stroke="currentColor" stroke-width="1"/>
</pattern></defs><rect width="100%" height="100%" fill="url(#bgtile)"/></svg>`;

// Små funklende stjerner langs kanterne på de grønne skærme.
const pts = [[5,16,1],[11,70,.7],[17,34,.5],[8,90,.8],[27,8,.6],[22,94,.5],[73,92,.6],[78,7,.7],[86,30,.9],[93,62,1],[89,86,.6],[96,12,.5],[40,4,.45],[62,96,.45]];
export const sky = '<div class="sky" aria-hidden="true">' +
  pts.map(([x,y,s],i)=>`<i style="left:${x}%;top:${y}%;--s:${s};--d:${(i*1.9)%9}s"></i>`).join('') + '</div>';

// Ornamental skillelinje med en ottetakket stjerne i midten.
export const divider = `<div class="divider" aria-hidden="true"><svg viewBox="0 0 260 24" fill="none" stroke="currentColor">
<path class="lineL" d="M8 12 H104 M20 8 H96 M20 16 H96"/><path class="lineR" d="M156 12 H252 M164 8 H240 M164 16 H240"/>
<g transform="translate(130 12)"><g class="star"><rect x="-8" y="-8" width="16" height="16"/><rect x="-8" y="-8" width="16" height="16" transform="rotate(45)"/><circle r="2.6" fill="currentColor"/></g></g>
<circle cx="4" cy="12" r="1.8" fill="currentColor"/><circle cx="256" cy="12" r="1.8" fill="currentColor"/>
</svg></div>`;
