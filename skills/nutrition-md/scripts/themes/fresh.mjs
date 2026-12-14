// Fresh: the market-stall sheet. A bright white page, a heavy bookish serif title
// with a hand-drawn lime stroke under it, calm italic text. The label stays regulated.
// All sizes scale with --k (page width / 210 mm), so the sheet fills A4 or Letter.

const INK = '#14170f';
const LIME = '#7fdc1b';
const PAPER = '#fbfaf6';

export default {
  id: 'fresh',
  label: 'Fresh market sheet',
  mood: 'Bookish serif title, a lime stroke, white paper. Bright, clean, appetising.',
  fonts: ['Fraunces:opsz,wght@9..144,500..900', 'Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..500'],
  css: `
.theme-fresh{background:${PAPER};color:${INK};font-family:"Newsreader","Iowan Old Style",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;
  padding:calc(var(--k)*15mm) calc(var(--k)*15mm) calc(var(--k)*10mm)}
.theme-fresh .card-head{margin-bottom:calc(var(--k)*9mm)}
.theme-fresh .card-kicker{font-family:"Fraunces",Georgia,serif;font-size:.78em;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#4f7a12;margin-bottom:.9em}
.theme-fresh .card-title{position:relative;display:inline-block;font-family:"Fraunces",Georgia,"Noto Naskh Arabic","Noto Serif JP",serif;font-weight:800;font-size:3.1em;line-height:1.02;letter-spacing:-.015em;padding-bottom:.22em}
.theme-fresh .card-title::after{content:"";position:absolute;left:0;bottom:0;width:62%;height:.17em;background:${LIME};border-radius:.1em;transform:rotate(-1.2deg);transform-origin:left}
.theme-fresh .card-desc{font-size:1.3em;font-style:italic;line-height:1.35;margin-top:.7em;max-width:34em;color:#3b4130}
.theme-fresh .nf{box-shadow:0 .1em .35em rgba(20,23,15,.08)}
.theme-fresh .nf-us,.theme-fresh .nf-eu{box-shadow:0 .08em .5em rgba(20,23,15,.1),0 1.2em 2.4em -1.2em rgba(20,23,15,.22)}
.theme-fresh .notes{font-size:1.08em;border-top:.12em solid ${INK};padding-top:1em}
.theme-fresh .notes b{font-family:"Fraunces",Georgia,serif;font-weight:700}
.theme-fresh .card-foot{margin-top:calc(var(--k)*5mm);font-size:.82em;font-style:italic;color:#52573f;display:flex;align-items:center;gap:.7em}
.theme-fresh .card-foot::before{content:"";flex:none;width:.7em;height:.7em;border-radius:50%;background:${LIME}}
`,
};
