// Bistro: a deep-green menu card with a gold double rule and a high-contrast italic title.
// The label panels stay white, so they read on the dark ground.

const GREEN = '#12261d';
const GOLD = '#cfa95a';
const CREAM = '#f3ead5';

export default {
  id: 'bistro',
  label: 'Bistro dark green',
  mood: 'Deep green card, gold double rule, italic display serif. Evening, restaurant, calm.',
  fonts: ['Cormorant+Garamond:ital,wght@0,500..700;1,500..700', 'Jost:wght@400;500;600'],
  css: `
.theme-bistro{background:radial-gradient(ellipse at 50% 0%,#1d3a2c,${GREEN} 70%);color:${CREAM};font-family:"Jost","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;
  padding:calc(var(--k)*13mm) calc(var(--k)*14mm) calc(var(--k)*9mm)}
.theme-bistro::before{content:"";position:absolute;inset:calc(var(--k)*5mm);border:.1em solid ${GOLD};box-shadow:inset 0 0 0 calc(var(--k)*1.4mm) ${GREEN},inset 0 0 0 calc(var(--k)*1.7mm) ${GOLD};pointer-events:none}
.theme-bistro .card-head{text-align:center;margin-bottom:calc(var(--k)*8mm)}
.theme-bistro .card-kicker{font-size:.72em;font-weight:500;letter-spacing:.32em;text-transform:uppercase;color:${GOLD};margin-bottom:1em}
.theme-bistro .card-title{font-family:"Cormorant Garamond",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-style:italic;font-weight:600;font-size:3.5em;line-height:1;letter-spacing:-.005em}
.theme-bistro .card-desc{font-size:1.02em;line-height:1.5;margin:1em auto 0;max-width:36em;color:#d9cfb6;font-weight:400}
.theme-bistro .panels{justify-content:center}
.theme-bistro .panels:not(.two){justify-items:center}
.theme-bistro .nf-us,.theme-bistro .nf-eu{box-shadow:0 .5em 1.6em rgba(0,0,0,.5)}
.theme-bistro .notes{margin-top:2.2em;text-align:center;font-size:.98em;line-height:1.6;color:${CREAM}}
.theme-bistro .notes b{color:${GOLD};font-weight:600}
.theme-bistro .notes .allergen b{color:${CREAM};font-weight:600}
.theme-bistro .card-foot{margin-top:calc(var(--k)*5mm);text-align:center;font-size:.68em;letter-spacing:.14em;text-transform:uppercase;color:${GOLD}}
`,
};
