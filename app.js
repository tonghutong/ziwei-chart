(function (root) {
  'use strict';
  const positions = {巳:1,午:2,未:3,申:4,辰:5,酉:8,卯:9,戌:12,寅:13,丑:14,子:15,亥:16};
  const topics = {命宫:'传统上用于观察性格与行事方式',兄弟:'传统上用于观察兄弟姐妹与同辈关系',夫妻:'传统上用于观察伴侣关系',子女:'传统上用于观察后辈与养育关系',财帛:'传统上用于观察资源取得与财务管理',疾厄:'传统上与身心议题相关，不是医学诊断',迁移:'传统上用于观察外部环境与出行',仆役:'传统上用于观察协作、人际与朋友',交友:'传统上用于观察协作、人际与朋友',官禄:'传统上用于观察职业与做事方式',田宅:'传统上用于观察住处与不动产议题',福德:'传统上用于观察精神生活与偏好',父母:'传统上用于观察长辈关系'};
  function parseInput(d,tm,g) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || d<'1901-02-19' || d>'2099-12-31')
      throw new Error('请输入支持范围内的公历日期（1901-02-19 至 2099-12-31）。');
    const [y,m,dd]=d.split('-').map(Number), day=new Date(Date.UTC(y,m-1,dd));
    if(day.getUTCMonth()!==m-1 || day.getUTCDate()!==dd) throw new Error('这不是有效的公历日期。');
    if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(tm)) throw new Error('请输入有效的出生时间。');
    if(!['男','女'].includes(g)) throw new Error('请选择传统排盘性别。');
    const h=Number(tm.slice(0,2));
    return {date:[y,m,dd].join('-'),index:Math.floor((h+1)/2),gender:g};
  }
  function chart(astro,date,time,gender) {
    const p=parseInput(date,time,gender);
    return astro.bySolar(p.date,p.index,p.gender,true,'zh-CN');
  }
  if(typeof module!=='undefined' && module.exports) module.exports={parseInput,chart};
  if(!root.document) return;
  const doc=root.document, byId=id=>doc.getElementById(id);
  const el=(tag,content,cls)=>{const n=doc.createElement(tag);n.textContent=content;if(cls)n.className=cls;return n;};
  const names=stars=>stars.map(s=>s.name+(s.brightness?'·'+s.brightness:'')+(s.mutagen?'（化'+s.mutagen+'）':'')).join('、')||'无';
  const format=p=>p.heavenlyStem+p.earthlyBranch;
  function details(p,focus) {
    const d=byId('details');
    d.replaceChildren(el('h3',p.name+' · '+format(p)+(p.isBodyPalace?'（身宫）':'')),el('p',topics[p.name]||'传统宫位'),el('p','主星：'+names(p.majorStars)),el('p','辅星：'+names(p.minorStars)),el('p','其他星曜：'+names(p.adjectiveStars)),el('p','大限：'+p.decadal.range.join('–')+' 岁（虚岁口径）'),el('p','小限年龄（虚岁）：'+p.ages.join('、')));
    if(focus)d.focus();
  }
  function render(c) {
    byId('meta').textContent='公历 '+c.solarDate+'｜农历 '+c.lunarDate+'｜'+c.time+'（'+c.timeRange+'）｜'+c.fiveElementsClass+'｜命宫 '+c.earthlyBranchOfSoulPalace+'／身宫 '+c.earthlyBranchOfBodyPalace+'｜命主 '+c.soul+'／身主 '+c.body;
    const g=byId('palaces');
    g.replaceChildren();
    for(const p of [...c.palaces].sort((a,b)=>positions[a.earthlyBranch]-positions[b.earthlyBranch])) {
      const b=el('button','','palace branch-'+p.earthlyBranch+(p.name==='命宫'?' core':''));
      b.type='button';
      b.append(el('strong',p.name+' '+format(p)+(p.isBodyPalace?' · 身':'')),el('span',names(p.majorStars)),el('small',p.decadal.range.join('–')+' 岁'));
      b.addEventListener('click',()=>{g.querySelectorAll('button').forEach(i=>i.setAttribute('aria-pressed',String(i===b)));details(p,true);});
      b.setAttribute('aria-pressed',String(p.name==='命宫'));
      g.append(b);
    }
    details(c.palaces.find(p=>p.name==='命宫')||c.palaces[0]);
    byId('result').hidden=false;
  }
  byId('birth').addEventListener('submit',e=>{
    e.preventDefault();
    try {
      if(!root.iztro?.astro) throw new Error('排盘引擎未加载，请确认目录结构完整。');
      render(chart(root.iztro.astro,byId('date').value,byId('time').value,byId('gender').value));
      byId('status').textContent='排盘完成。点按宫位可查看详情。';
    } catch(e) {byId('result').hidden=true;byId('status').textContent=e.message||'无法排盘，请检查输入。';}
  });
  byId('demo').addEventListener('click',()=>{
    byId('date').value='2000-08-16';
    byId('time').value='03:30';
    byId('gender').value='女';
    byId('birth').requestSubmit();
  });
})(globalThis);
