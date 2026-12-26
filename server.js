
const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');

try{
  for(const l of fs.readFileSync(path.join(__dirname,'.env'),'utf8').split(/\r?\n/)){
    const m=l.match(/^\s*(\w+)\s*=\s*(.*?)\s*$/);
    if(m&&!process.env[m[1]])process.env[m[1]]=m[2];
  }
}catch{}

const KEY=process.env.API_FOOTBALL_KEY;
const APISH=process.env.APISH_KEY;
const PORT=process.env.PORT||3000;
const LIVE=Math.max(15,+process.env.LIVE_TTL||15);
const DAILY=+process.env.DAILY_LIMIT||7000;
const MAX_SEASON=2024;

const why=s=>s===401||s===403
  ?'The football API rejected the key. Check API_FOOTBALL_KEY.'
  :s===429
  ?'Football API request limit reached. Try again later.'
  :'Football API is unavailable (HTTP '+s+').';

let check={at:0};

async function status(){
  if(!KEY)return{ok:false,error:'API_FOOTBALL_KEY is missing.'};
  if(Date.now()-check.at<60000)return check.v;

  let v;
  try{
    const r=await fetch('https://v3.football.api-sports.io/status',{
      headers:{'x-apisports-key':KEY},
      signal:AbortSignal.timeout(10000)
    });

    if(!r.ok)throw Error(why(r.status));

    const j=await r.json();
    const e=Object.values(j.errors||{});
    if(e.length)throw Error(e.join(' '));

    v={
      ok:!!j.response?.subscription?.active,
      plan:j.response?.subscription?.plan,
      requests:j.response?.requests
    };
  }catch(e){
    v={ok:false,error:e.message};
  }

  check={at:Date.now(),v};
  return v;
}

const cache=new Map();
const hits=new Map();
const used={day:'',n:0};

function spend(){
  const d=new Date().toISOString().slice(0,10);
  if(used.day!==d){
    used.day=d;
    used.n=0;
  }
  if(used.n>=DAILY)
    throw Error('Daily data limit reached. Updates resume at 00:00 UTC.');
  used.n++;
}

async function api(q,ttl){
  if(!KEY)throw Error('Live data is not configured yet.');

  let c=cache.get(q);

  if(!c){
    if(cache.size>500)cache.clear();
    cache.set(q,c={at:0,try:0});
  }

  if(c.data&&Date.now()-c.at<ttl*1000)return c;
  if(c.p)return c.p;

  if(c.err&&Date.now()-c.try<30000){
    if(c.data)return{...c,stale:c.err};
    throw Error(c.err);
  }

  c.try=Date.now();

  return c.p=(async()=>{
    try{
      spend();

      const r=await fetch('https://v3.football.api-sports.io/'+q,{
        headers:{'x-apisports-key':KEY},
        signal:AbortSignal.timeout(10000)
      });

      if(!r.ok)throw Error(why(r.status));

      const j=await r.json();
      const e=Object.values(j.errors||{});
      if(e.length)throw Error(e.join(' '));

      Object.assign(c,{
        data:j.response,
        at:Date.now(),
        err:null
      });

      return c;
    }catch(e){
      if(e.name==='TimeoutError'||e.name==='TypeError')
        e=Error('Football API did not respond. Try again shortly.');

      c.err=e.message;

      if(c.data)return{...c,stale:c.err};
      throw e;
    }finally{
      c.p=null;
    }
  })();
}

const id=v=>{
  if(!/^\d{1,9}$/.test(v||''))throw Error('Invalid id');
  return v;
};

const tmCache=new Map();
const tmUsed={day:'',n:0};
const TM_DAILY=+process.env.TM_DAILY_LIMIT||100;
const DATA=process.env.DATA_DIR||path.join(__dirname,'data');
const STORE=path.join(DATA,'tm-cache.json');

try{
  const j=JSON.parse(fs.readFileSync(STORE,'utf8'));
  Object.assign(tmUsed,j.used);
  for(const [k,v] of j.cache)tmCache.set(k,v);
}catch{}

function persist(){
  try{
    fs.mkdirSync(DATA,{recursive:true});
    fs.writeFileSync(
      STORE+'.tmp',
      JSON.stringify({
        used:tmUsed,
        cache:[...tmCache]
          .filter(([,v])=>v.data)
          .map(([k,v])=>[k,{at:v.at,data:v.data}])
      })
    );
    fs.renameSync(STORE+'.tmp',STORE);
  }catch(e){
    console.error('Cache not saved:',e.message);
  }
}

const tmUrl=(pathname,params)=>{
  const url=new URL('https://api.api.sh/transfermarkt/v1/'+pathname);
  for(const [k,v] of Object.entries(params))
    url.searchParams.set(k,v);
  return url.toString();
};

const peek=(pathname,params)=>
  tmCache.get(tmUrl(pathname,params))?.data;

async function tm(pathname,params,ttl=21600){
  if(!APISH)
    throw Error('Transfermarkt data is not configured. Add APISH_KEY on the server.');

  const url=tmUrl(pathname,params);
  let c=tmCache.get(url);

  if(!c){
    if(tmCache.size>600)
      tmCache.delete(tmCache.keys().next().value);
    tmCache.set(url,c={at:0});
  }

  if(c.data&&Date.now()-c.at<ttl*1000)
    return{data:c.data,at:c.at};

  if(c.p)return c.p;

  return c.p=(async()=>{
    try{
      const d=new Date().toISOString().slice(0,10);

      if(tmUsed.day!==d){
        tmUsed.day=d;
        tmUsed.n=0;
      }

      if(tmUsed.n>=TM_DAILY)
        throw Error('Daily transfer data limit reached. It resets at 00:00 UTC.');

      tmUsed.n++;
      persist();

      const r=await fetch(url,{
        headers:{'x-api-key':APISH},
        signal:AbortSignal.timeout(15000)
      });

      const j=await r.json().catch(()=>null);

      if(!r.ok||!j||j.success===false)
        throw Error(j?.error||'Transfermarkt data provider error (HTTP '+r.status+').');

      Object.assign(c,{data:j,at:Date.now()});
      persist();

      return{data:c.data,at:c.at};
    }catch(e){
      if(e.name==='TimeoutError'||e.name==='TypeError')
        e=Error('Transfer data provider did not respond. Try again shortly.');

      if(c.data)
        return{data:c.data,at:c.at,stale:e.message};

      throw e;
    }finally{
      c.p=null;
    }
  })();
}

const community=require('./auth');

const routes={

  live:()=>api('fixtures?live=all',LIVE),

  fixtures:s=>{
    const d=s.get('date');
    const z=s.get('tz')||'UTC';

    if(!/^\d{4}-\d\d-\d\d$/.test(d)||
       !/^[\w+\-/]{1,40}$/.test(z))
      throw Error('Invalid date');

    return api(
      `fixtures?date=${d}&timezone=${encodeURIComponent(z)}`,
      60
    );
  },

  leagues:()=>api('leagues?current=true',86400),

  match:s=>api('fixtures?id='+id(s.get('id')),LIVE),

  standings:async s=>{
    const l=id(s.get('league'));
    const i=await api(`leagues?id=${l}&current=true`,86400);
    const y=i.data[0]?.seasons?.[0]?.year;

    if(!y)throw Error('No current season for this competition.');

    return api(`standings?league=${l}&season=${y}`,3600);
  },

  team:s=>api('teams?id='+id(s.get('id')),86400),

  squad:s=>api('players/squads?team='+id(s.get('id')),86400),

  // Player statistics: free-plan compatible seasons only.
  stats:async s=>{
    const p=id(s.get('id'));

    const y=await api(
      'players/seasons?player='+p,
      86400
    );

    const seasons=(y.data||[])
      .map(Number)
      .filter(v=>v>=2022&&v<=MAX_SEASON);

    if(!seasons.length)
      return{...y,data:[]};

    const season=Math.max(...seasons);

    return api(
      `players?id=${p}&season=${season}`,
      86400
    );
  },

  'player-recent':s=>{
    const p=id(s.get('id'));
    const n=+(s.get('last')||5);

    if(![5,10].includes(n))
      throw Error('Choose 5 or 10 recent matches.');

    return api(`fixtures?player=${p}&last=${n}`,1800);
  },

  'player-match-stats':async s=>{
    const p=id(s.get('id'));
    const f=id(s.get('fixture'));

    const r=await api(`fixtures/players?fixture=${f}`,60);
    const rows=[];

    for(const team of r.data||[]){
      for(const player of team.players||[]){
        if(String(player.player?.id)===p){
          rows.push({
            team:team.team,
            player:player.player,
            statistics:player.statistics||[]
          });
        }
      }
    }

    return{...r,data:rows};
  },

  transfers:s=>api('transfers?player='+id(s.get('id')),86400),

  trophies:s=>api('trophies?player='+id(s.get('id')),86400),

  player:s=>api('players/profiles?player='+id(s.get('id')),86400),

  // Player search: defaults to 2024 and never requests a newer season.
  'player-search':s=>{
    const q=(s.get('q')||'').trim();

    if(q.length<2||q.length>60)
      throw Error('Enter at least 2 characters.');

    const requested=+(s.get('season')||MAX_SEASON);

    if(requested<2022||requested>2100)
      throw Error('Invalid season');

    const season=Math.min(requested,MAX_SEASON);

    return api(
      `players?search=${encodeURIComponent(q)}&season=${season}`,
      3600
    );
  },

  'tm-search':s=>{
    const q=(s.get('q')||'').trim();

    if(q.length<2||q.length>60)
      throw Error('Enter at least 2 characters.');

    return tm('search',{q},21600);
  },

  'tm-player':s=>{
    const p=id(s.get('id'));
    return tm('player',{player_id:p},21600);
  },

  'tm-ranking':s=>tm('market-value-ranking',{},21600),

  ...require('./transfers')({tm,peek})
};

setInterval(()=>hits.clear(),60000).unref();

http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');

  const send=(code,body,type='application/json')=>{
    const h={};

    if(body.length>1024&&
       /\bgzip\b/.test(req.headers['accept-encoding']||'')){
      body=zlib.gzipSync(body);
      h['Content-Encoding']='gzip';
    }

    res.writeHead(code,{
      ...h,
      'Content-Type':type+'; charset=utf-8',
      'X-Content-Type-Options':'nosniff',
      'Cache-Control':'no-store'
    });

    res.end(body);
  };

  if(u.pathname==='/')
    return send(
      200,
      fs.readFileSync(path.join(__dirname,'public/index.html')),
      'text/html'
    );

  if(/^\/(transfers|home|comments)\.(js|css)$/.test(u.pathname))
    return send(
      200,
      fs.readFileSync(path.join(__dirname,'public',u.pathname.slice(1))),
      u.pathname.endsWith('.js')?'text/javascript':'text/css'
    );

  const file={
    '/manifest.webmanifest':'application/manifest+json',
    '/sw.js':'text/javascript',
    '/icon-192.png':'image/png',
    '/icon-512.png':'image/png'
  }[u.pathname];

  if(file){
    res.writeHead(200,{
      'Content-Type':file,
      'Cache-Control':'no-cache'
    });

    return res.end(
      fs.readFileSync(path.join(__dirname,'public',u.pathname.slice(1)))
    );
  }

  if(u.pathname.startsWith('/api/auth/')||
     u.pathname.startsWith('/api/comments'))
    return community(req,res,u);

  if(u.pathname==='/healthz')
    return send(200,'{"ok":true}');

  if(u.pathname==='/api/status'){
    const v=await status();
    return send(v.ok?200:503,JSON.stringify(v));
  }

  const name=u.pathname.slice(5);

  if(!u.pathname.startsWith('/api/')||
     !Object.hasOwn(routes,name))
    return send(404,'{"error":"Not found"}');

  const ip=String(
    req.headers['x-forwarded-for']||req.socket.remoteAddress
  ).split(',')[0].trim();

  const n=(hits.get(ip)||0)+1;
  hits.set(ip,n);

  if(n>120)
    return send(429,'{"error":"Too many requests. Wait a minute."}');

  try{
    const c=await routes[name](u.searchParams);

    send(200,JSON.stringify({
      data:c.data,
      updated:c.at,
      stale:c.stale
    }));
  }catch(e){
    send(502,JSON.stringify({error:e.message}));
  }

}).listen(PORT,()=>{
  console.log(
    'FOOTLY: http://localhost:'+PORT+
    (KEY?'':'  (API key missing)')
  );
});
