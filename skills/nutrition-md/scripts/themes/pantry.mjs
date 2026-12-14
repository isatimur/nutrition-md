// Pantry: a blue gingham tea-towel border around a white label card, tomato-red title.

const BLUE = '#2f5fa8';
const RED = '#d3382a';
const INK = '#1b2a44';

export default {
  id: 'pantry',
  label: 'Pantry gingham',
  mood: 'Blue gingham border, a tomato-red display title, a clean white label card. Friendly kitchen.',
  fonts: ['Gloock', 'DM+Sans:wght@400;500;700'],
  css: `
.theme-pantry{color:${INK};font-family:"DM Sans","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;
  background-color:#fff;
  background-image:linear-gradient(90deg,rgba(47,95,168,.3) 50%,transparent 50%),linear-gradient(rgba(47,95,168,.3) 50%,transparent 50%);
  background-size:calc(var(--k)*8mm) calc(var(--k)*8mm);
  padding:calc(var(--k)*9mm)}
.theme-pantry .card-head{background:#fff;padding:calc(var(--k)*9mm) calc(var(--k)*10mm) calc(var(--k)*3mm);border-radius:calc(var(--k)*3mm) calc(var(--k)*3mm) 0 0}
.theme-pantry .card-kicker{display:inline-block;background:${BLUE};color:#fff;font-weight:700;font-size:.74em;letter-spacing:.12em;text-transform:uppercase;padding:.4em .8em .35em;border-radius:2em;margin-bottom:1em}
.theme-pantry .card-title{font-family:"Gloock",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-weight:400;font-size:3em;line-height:1.04;color:${RED}}
.theme-pantry .card-desc{font-size:1.1em;line-height:1.45;margin-top:.7em;color:#42527a}
.theme-pantry .card-body{background:#fff;padding:calc(var(--k)*5mm) calc(var(--k)*10mm) calc(var(--k)*4mm)}
.theme-pantry .nf-us,.theme-pantry .nf-eu{box-shadow:0 .1em .4em rgba(27,42,68,.18)}
.theme-pantry .notes{margin-top:1.6em;font-size:1em;line-height:1.5;padding-top:.9em;border-top:.14em dotted ${BLUE}}
.theme-pantry .notes b{font-weight:700}
.theme-pantry .card-foot{background:#fff;font-size:.72em;color:#42527a;padding:calc(var(--k)*2.5mm) calc(var(--k)*10mm) calc(var(--k)*5mm);border-radius:0 0 calc(var(--k)*3mm) calc(var(--k)*3mm)}
`,
};
