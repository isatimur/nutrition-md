// Farmstand: stamped kraft paper. A slab-serif title, a red rubber-stamp kicker,
// brown ink on brown paper. The label panels sit on it like sticky white labels.

const INK = '#3b2614';
const KRAFT = '#d6b585';
const STAMP = '#b4341f';

export default {
  id: 'farmstand',
  label: 'Farmstand kraft',
  mood: 'Brown kraft paper, slab-serif stamp type, a red rubber stamp. Honest and handmade.',
  fonts: ['Alfa+Slab+One', 'Karla:ital,wght@0,400..800;1,400..600'],
  css: `
.theme-farmstand{color:${INK};font-family:"Karla","Helvetica Neue",Arial,"Noto Sans Arabic","Noto Sans JP",sans-serif;
  background-color:${KRAFT};
  background-image:radial-gradient(circle at 18% 22%,rgba(255,255,255,.22),transparent 38%),radial-gradient(circle at 82% 78%,rgba(90,52,16,.2),transparent 45%),repeating-linear-gradient(94deg,rgba(90,52,16,.05) 0,rgba(90,52,16,.05) 1px,transparent 1px,transparent 5px);
  padding:calc(var(--k)*14mm) calc(var(--k)*14mm) calc(var(--k)*9mm)}
.theme-farmstand .card-head{margin-bottom:calc(var(--k)*8mm);border-bottom:.2em solid ${INK};padding-bottom:calc(var(--k)*5mm)}
.theme-farmstand .card-kicker{display:inline-block;font-weight:800;font-size:.8em;letter-spacing:.18em;text-transform:uppercase;color:${STAMP};border:.18em solid ${STAMP};border-radius:.3em;padding:.35em .7em .3em;transform:rotate(-2deg);margin-bottom:1.1em;opacity:.92}
.theme-farmstand .card-title{font-family:"Alfa Slab One","Rockwell",Georgia,"Noto Naskh Arabic",serif;font-weight:400;font-size:2.9em;line-height:1.06;text-transform:uppercase;letter-spacing:.005em}
.theme-farmstand .card-desc{font-size:1.2em;font-style:italic;line-height:1.35;margin-top:.7em;font-weight:500}
.theme-farmstand .nf-us,.theme-farmstand .nf-eu{box-shadow:.1em .2em .5em rgba(59,38,20,.35),0 0 0 .3em rgba(255,255,255,.35)}
.theme-farmstand .notes{font-size:1.05em;font-weight:500}
.theme-farmstand .notes b{font-weight:800}
.theme-farmstand .card-foot{margin-top:calc(var(--k)*5mm);padding-top:.8em;border-top:.14em dashed ${INK};font-size:.8em;font-weight:700;letter-spacing:.1em;text-transform:uppercase}
`,
};
