/** WealthGenie material roles. On large signed-in desktops, CSS supplies
 * neutral Obsidian structural colors. Every legacy RGB fallback is preserved
 * for smaller viewports and the public auth screen. Ink, monetary data colors,
 * and semantic status palettes remain distinct from structural backgrounds.
 */
const shade = (values) => Object.fromEntries([50,100,200,300,400,500,600,700,800,900,950].slice(0,values.length).map((s,i)=>[s,values[i]]));
// Space-separated RGB permits Tailwind's opacity utilities and alpha-aware
// gradients to keep working. Scope the override in the desktop workspace CSS.
const material = (role, fallback) => {
  const rgb = [1,3,5].map(i => parseInt(fallback.slice(i,i+2),16)).join(' ');
  return `rgb(var(--wg-obsidian-${role}, ${rgb}) / <alpha-value>)`;
};
const bg = material('canvas','#0B1520'), panel = material('panel','#11212D'),
      raised = material('raised','#1A303D'), rail = material('rail','#101E2B');
const line = material('line','#2B414E'), control = material('control','#687F92');
const ink = '#EEF5F8', muted = '#B3C8D1';
const accent = '#9ADBD1', actionInk = '#102B2B';
const brand = shade(['#19343E','#1E3D46','#396774','#7EB7BD','#8DC7C9','#94D4D1',accent,accent,'#B5E7DF','#CFEEE7','#E2F6F2']);
const palette = {
  emerald: ['#142F33','#1C3E41','#3A696A','#72C5B8','#2C827D','#23675E','#1D574F','#A5DED5'],
  blue: ['#182A48','#223856','#3E587A','#98BAF9','#416BA8','#34588D','#2C4772','#C6DAFF'],
  indigo: ['#252844','#303755','#515B83','#B6B8F6','#6265AA','#4D5390','#41477C','#D0D1FA'],
  amber: ['#302820','#3D3225','#786044','#E1C28C','#E1C28C','#715835','#5A462C','#F3DEB5'],
  rose: ['#31252E','#412F38','#825862','#FFAFA9','#9F5560','#934B53','#7B3E48','#FFD5D2'],
  red: ['#31252E','#412F38','#825862','#FFAFA9','#9F5560','#934B53','#7B3E48','#FFD5D2'],
};
const statusText = Object.fromEntries(Object.entries(palette).map(([name,[soft,mid,edge,strong,mark,button,hover,light]])=>[name,shade([light,light,light,strong,strong,strong,strong,strong,light,light,light])]));
const statusBackground = Object.fromEntries(Object.entries(palette).map(([name,[soft,mid,edge,strong,mark,button,hover]])=>[name,shade([soft,mid,mid,edge,mark,mark,button,hover,hover,hover,hover])]));
const statusBorder = Object.fromEntries(Object.entries(palette).map(([name,[soft,mid,edge,strong]])=>[name,shade([line,line,edge,edge,strong,strong,strong,strong,strong,strong,strong])]));

/** @type {import('tailwindcss').Config} */
export default {
  content:['./index.html','./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        paper:bg, ink, forest:'#2A4164', rule:line, muted,
        surface: { DEFAULT:panel, raised, rail, field:bg, line, control },
        action: {DEFAULT:accent,ink:actionInk,hover:'#B5E9DF'},
        data: {positive:'#8CD9C9',negative:'#FFB4AD',blue:'#A1CBE8',secondary:'#86B6D3',violet:'#B6B8F6',gold:'#E1C28C'},
        tint:'#FFFFFF', overlay:material('overlay','#050912'),
        canvas:{DEFAULT:bg,subtle:rail,warm:raised,card:panel},
        navy:shade([muted,muted,'#9FB4CF','#A4B9D4','#B3C8D1','#B4C7DF','#B8CBE1','#C8D7EA','#D2DFEE','#E0EAF6',ink]),
        slate:shade([muted,muted,'#C6D5E7','#9DB3D0','#B3C8D1','#B3C8D1','#B7C9DF','#C6D5E7','#D2DFEE','#E0EAF6',ink]),
        genie:brand,
        sage:shade([muted,muted,'#91B3BE','#A8C7CD','#B7D7D7','#C9E5DD','#D6ECE5','#E4F1EA']),
        ...statusText,
      },
      backgroundColor: {
        white:panel,
        navy:shade([rail,raised,line,control,control,material('neutral4','#526B8A'),material('neutral3','#405976'),material('neutral2','#2E4665'),material('neutral3','#305260'),material('neutral2','#27444F'),material('neutral1','#223C4C')]),
        slate:shade([rail,raised,material('neutral1','#25364D'),line,material('neutral4','#536D8B'),material('neutral5','#617A96'),material('neutral3','#3A526F'),material('neutral2','#293F5C'),material('neutral1','#1E314B'),material('raised','#16263E'),bg]),
        genie:shade([material('jade-soft','#152B36'),material('jade-hover','#1D3944'),material('jade-edge','#315860'),material('jade-strong','#537F88'),material('jade-outline','#749FA9'),material('jade-outline','#7CA8AC'),material('jade-selected','#2D5D60'),material('jade-edge','#285158'),material('jade-selected','#30545C'),material('jade-hover','#294852'),material('jade-soft','#203451')]),
        sage:shade([material('jade-soft','#18313C'),material('jade-hover','#213B45'),material('jade-edge','#2C4B52'),material('jade-strong','#3D6269'),material('jade-strong','#476C72'),material('jade-edge','#315659'),material('jade-hover','#29494D'),material('jade-soft','#234147')]),
        ...statusBackground,
      },
      borderColor: {
        navy:shade([line,line,line,control,control,control,control,accent,material('neutral4','#466180'),control,control]),
        slate:shade([line,line,line,control,control,control,material('neutral4','#435C7D'),material('neutral4','#435C7D'),line,line,line]),
        genie:shade([line,line,material('jade-strong','#416C77'),material('jade-outline','#719DA9'),accent,accent,accent,accent,accent,accent,accent]),
        ...statusBorder,
      },
      ringColor:{genie:{100:control,200:'#91B3EE',300:accent,500:accent},slate:{200:control,300:control},indigo:{200:'#B6B8F6'}},
      ringOffsetColor:{white:bg},
      outlineColor:{genie:{700:accent}},
      accentColor:{genie:{600:accent},rose:{500:'#FFB4AD'}},
      fontSize: { xs:['.8125rem',{lineHeight:'1.15rem'}], sm:['.9375rem',{lineHeight:'1.4rem'}] },
      fontFamily: {
        sans:['system-ui','-apple-system','BlinkMacSystemFont','"Segoe UI"','sans-serif'],
        serif:['system-ui','sans-serif'],
        editorial:['system-ui','-apple-system','BlinkMacSystemFont','"Segoe UI"','sans-serif'],
      },
      borderRadius:{panel:'0.55rem',control:'0.45rem'},
      backdropBlur:{xs:'2px'},
      boxShadow:{
        '2xs':'none',subtle:'none',card:'0 4px 12px rgb(0 0 0 / .16)',elevated:'0 16px 40px -15px rgb(0 0 0 / .7)',
      },
    },
  },
  plugins:[],
};
