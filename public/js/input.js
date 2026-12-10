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
    else if('qQ'.includes(e.key)){e.preventDefault();heroSkillAt(0);}
    else if('eE'.includes(e.key)){e.preventDefault();heroSkillAt(1);}
    else if('rR'.includes(e.key)){e.preventDefault();heroSkillAt(2);}
    else if('fF'.includes(e.key)){e.preventDefault();heroSkillAt(3);}
    else if(e.key===' '){e.preventDefault();heroWait();}
  }else if(myRole==='demon'){
    // 魔王ターンは無いので、勇者の行動中でもいつでも操作できる
    // 数字キー：現在のタブに応じてカード選択
    if(e.key>='1'&&e.key<='9'){e.preventDefault();demonSelectCardAt(parseInt(e.key)-1);}
    else if(e.key==='Enter'){e.preventDefault();deploySelected();}
    else if(e.key==='Escape'){e.preventDefault();demonClearCard();}
    // タブ切り替え
    else if('mM'.includes(e.key)){e.preventDefault();demonCycleTab();}
    // スキル：Z/X/C/V = スキル1〜4、A/S/D/F = スキル5〜8
    else if('zZ'.includes(e.key)){e.preventDefault();demonSkillAt(0);}
    else if('xX'.includes(e.key)){e.preventDefault();demonSkillAt(1);}
    else if('cC'.includes(e.key)){e.preventDefault();demonSkillAt(2);}
    else if('vV'.includes(e.key)){e.preventDefault();demonSkillAt(3);}
    else if('aA'.includes(e.key)){e.preventDefault();demonSkillAt(4);}
    else if('sS'.includes(e.key)){e.preventDefault();demonSkillAt(5);}
    else if('dD'.includes(e.key)){e.preventDefault();demonSkillAt(6);}
    else if('fF'.includes(e.key)){e.preventDefault();demonSkillAt(7);}
  }
});

document.getElementById('bu').onclick=()=>heroMove(0,-1);
document.getElementById('bd').onclick=()=>heroMove(0,1);
document.getElementById('bl').onclick=()=>heroMove(-1,0);
document.getElementById('br').onclick=()=>heroMove(1,0);
document.getElementById('skip-btn').onclick=()=>heroWait();
document.getElementById('deployBtn').onclick=()=>deploySelected();
document.getElementById('rb').onclick=()=>location.reload();
