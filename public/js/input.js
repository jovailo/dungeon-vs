document.getElementById('chatSend').onclick=()=>{
  const inp=document.getElementById('chatInput'),t=inp.value.trim();if(!t)return;
  sendWS({type:'chat',text:t});addChat(myRole,t);inp.value='';
};
document.getElementById('chatInput').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();document.getElementById('chatSend').click();}});

// ================================================================
// キーボード
// ================================================================
document.addEventListener('keydown',e=>{
  if(!hero||done)return;
  if(document.activeElement===document.getElementById('chatInput'))return;
  if(myRole==='hero'){
    const mv={w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],W:[0,-1],S:[0,1],A:[-1,0],D:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
    if(mv[e.key]){e.preventDefault();heroMove(...mv[e.key]);}
    else if('qQ'.includes(e.key)){e.preventDefault();const s=hero.skills[0];if(s?.cd===0)useHeroSkill(s);}
    else if('eE'.includes(e.key)){e.preventDefault();const s=hero.skills[1];if(s?.cd===0)useHeroSkill(s);}
    else if('rR'.includes(e.key)){e.preventDefault();const s=hero.skills[2];if(s?.cd===0)useHeroSkill(s);}
    else if('fF'.includes(e.key)){e.preventDefault();const s=hero.skills[3];if(s?.cd===0)useHeroSkill(s);}
    else if(e.key===' '){e.preventDefault();log('勇者が待機','');endHeroTurn();}
  }else if(myRole==='demon'){
    // 魔王ターンは無いので、勇者の行動中でもいつでも操作できる
    // 数字キー：現在のタブに応じてカード選択
    if(e.key>='1'&&e.key<='9'){
      e.preventDefault();
      const allowed=FLOOR_ENEMY_TABLE[Math.min(fl,5)];
      const cards=currentTab==='mob'
        ? MON_CARDS.filter(c=>allowed.includes(c.stype))
        : currentTab==='special'
          ? SPECIAL_MON_CARDS
          : TRAP_CARDS;
      const c=cards[parseInt(e.key)-1];
      if(c&&demonPtLeft>=c.cost){selectedCard=c.id;renderDemonPanel();}
    }
    else if(e.key==='Enter'){e.preventDefault();deploySelected();}
    else if(e.key==='Escape'){e.preventDefault();selectedCard=null;renderDemonPanel();}
    // タブ切り替え
    else if('mM'.includes(e.key)){e.preventDefault();switchTab(currentTab==='mob'?'special':currentTab==='special'?'trap':'mob');}
    // スキル：Z/X/C/V = スキル1〜4、A/S/D/F = スキル5〜8
    else if('zZ'.includes(e.key)){e.preventDefault();const s=demonSkills?.[0];if(s?.cd===0)useDemonSkill(s);}
    else if('xX'.includes(e.key)){e.preventDefault();const s=demonSkills?.[1];if(s?.cd===0)useDemonSkill(s);}
    else if('cC'.includes(e.key)){e.preventDefault();const s=demonSkills?.[2];if(s?.cd===0)useDemonSkill(s);}
    else if('vV'.includes(e.key)){e.preventDefault();const s=demonSkills?.[3];if(s?.cd===0)useDemonSkill(s);}
    else if('aA'.includes(e.key)){e.preventDefault();const s=demonSkills?.[4];if(s?.cd===0)useDemonSkill(s);}
    else if('sS'.includes(e.key)){e.preventDefault();const s=demonSkills?.[5];if(s?.cd===0)useDemonSkill(s);}
    else if('dD'.includes(e.key)){e.preventDefault();const s=demonSkills?.[6];if(s?.cd===0)useDemonSkill(s);}
    else if('fF'.includes(e.key)){e.preventDefault();const s=demonSkills?.[7];if(s?.cd===0)useDemonSkill(s);}
  }
});

document.getElementById('bu').onclick=()=>heroMove(0,-1);
document.getElementById('bd').onclick=()=>heroMove(0,1);
document.getElementById('bl').onclick=()=>heroMove(-1,0);
document.getElementById('br').onclick=()=>heroMove(1,0);
document.getElementById('skip-btn').onclick=()=>{
  if(myRole==='hero'&&!done){log('勇者が待機','');endHeroTurn();}
};
document.getElementById('deployBtn').onclick=()=>deploySelected();
document.getElementById('rb').onclick=()=>location.reload();
