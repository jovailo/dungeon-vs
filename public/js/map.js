// ================================================================
// マップ生成
// ================================================================
function genMap(){
  const m=Array.from({length:ROWS},()=>Array(COLS).fill(0));
  const rooms=[];
  for(let i=0;i<10;i++){
    const rw=rng(3,6),rh=rng(3,5),rx=rng(1,COLS-rw-1),ry=rng(1,ROWS-rh-1);
    if(rooms.some(r=>rx<r.x+r.w+1&&rx+rw>r.x-1&&ry<r.y+r.h+1&&ry+rh>r.y-1))continue;
    for(let y=ry;y<ry+rh;y++)for(let x=rx;x<rx+rw;x++)m[y][x]=1;
    rooms.push({x:rx,y:ry,w:rw,h:rh});
  }
  for(let i=1;i<rooms.length;i++){
    let x1=~~(rooms[i-1].x+rooms[i-1].w/2),y1=~~(rooms[i-1].y+rooms[i-1].h/2);
    let x2=~~(rooms[i].x+rooms[i].w/2),y2=~~(rooms[i].y+rooms[i].h/2);
    while(x1!==x2){m[y1][x1]=1;x1+=x1<x2?1:-1;}
    while(y1!==y2){m[y1][x1]=1;y1+=y1<y2?1:-1;}
  }
  return{m,rooms};
}
function floorTiles(m,ex=[]){
  const t=[];for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)
    if(m[y][x]===1&&!ex.some(e=>e.x===x&&e.y===y))t.push({x,y});
  return t;
}
function randFloor(m,ex){const t=floorTiles(m,ex);return t.length?t[rng(0,t.length-1)]:null;}
function calcFov(px,py,m){return calcFovRange(px,py,m,7);}
function calcFovRange(px,py,m,range){
  const v=Array.from({length:ROWS},()=>Array(COLS).fill(false));
  for(let a=0;a<360;a+=2){
    let rx=px,ry=py;
    const dx=Math.cos(a*Math.PI/180)*0.45,dy=Math.sin(a*Math.PI/180)*0.45;
    for(let r=0;r<range;r++){
      const cx=Math.round(rx),cy=Math.round(ry);
      if(cx<0||cx>=COLS||cy<0||cy>=ROWS)break;
      v[cy][cx]=true;if(m[cy][cx]===0)break;
      rx+=dx;ry+=dy;
    }
  }
  return v;
}

// ================================================================
// BFS経路探索（敵が壁・他の敵を迂回して勇者を追う）
// ================================================================
function bfsNextStep(ex,ey,tx,ty,m,others){
  // 敵(ex,ey)から目標(tx,ty)への最初の1歩を返す
  // others: 通行不可のマス一覧 [{x,y}]
  if(ex===tx&&ey===ty)return null;
  const blocked=(x,y)=>others.some(o=>o.x===x&&o.y===y);
  const visited=Array.from({length:ROWS},()=>Array(COLS).fill(false));
  visited[ey][ex]=true;
  // キュー：{x, y, firstStep:{dx,dy}}
  const queue=[];
  const dirs=[[0,-1],[0,1],[-1,0],[1,0]];
  for(const[dx,dy]of dirs){
    const nx=ex+dx,ny=ey+dy;
    if(nx<0||nx>=COLS||ny<0||ny>=ROWS)continue;
    if(m[ny][nx]===0)continue;          // 壁
    if(blocked(nx,ny)&&!(nx===tx&&ny===ty))continue; // 他の敵（目標は例外）
    visited[ny][nx]=true;
    queue.push({x:nx,y:ny,step:{dx,dy}});
  }
  let head=0;
  while(head<queue.length){
    const{x,y,step}=queue[head++];
    if(x===tx&&y===ty)return step;
    for(const[dx,dy]of dirs){
      const nx=x+dx,ny=y+dy;
      if(nx<0||nx>=COLS||ny<0||ny>=ROWS)continue;
      if(m[ny][nx]===0)continue;
      if(visited[ny][nx])continue;
      if(blocked(nx,ny)&&!(nx===tx&&ny===ty))continue;
      visited[ny][nx]=true;
      queue.push({x:nx,y:ny,step});
    }
  }
  return null; // 到達不能
}

