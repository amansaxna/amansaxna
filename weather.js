// The optional weather selection is a snapshot. No implicit requests or IP lookup.
globalThis.Sky = class Sky {
  id=0;
  city=null;
  note='';
  clear(){this.id++;this.city=null;this.note='';}
  static map(code){
    if([71,73,75,77,85,86].includes(code))return 'snow';
    if(code>=95)return 'storm';
    if(code>=51)return 'rain';
    return code>1?'cloud':'clear';
  }
  async request(name,get=fetch){
    const id=++this.id;
    this.city=null;
    this.note='Checking '+name+'…';
    const json=async url=>{
      const res=await get(url,{signal:AbortSignal.timeout(10000)});
      if(!res.ok)throw Error();
      return res.json();
    };
    try{
      const geo=await json('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(name));
      if(id!==this.id)return;
      const place=geo.results[0];
      const data=await json('https://api.open-meteo.com/v1/forecast?latitude='+place.latitude+'&longitude='+place.longitude+'&current=is_day,weather_code&timezone=auto');
      if(id!==this.id)return;
      const c=data.current;
      if(!Number.isInteger(c.weather_code)||![0,1].includes(c.is_day)||!/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(c.time)||!data.timezone)throw Error();
      this.city={label:[place.name,place.country].filter(Boolean).join(', '),time:c.time,zone:data.timezone,day:!!c.is_day,weather:Sky.map(c.weather_code)};
      this.note='';
    }catch{
      if(id===this.id)this.note='Weather unavailable. Showing the illustrated preset.';
    }
  }
  state(now,act,sky='local',weather='story'){
    const c=this.city, pad=n=>String(n).padStart(2,'0');
    const stamp=c?c.time.replace('T',' '):[now.getFullYear(),pad(now.getMonth()+1),pad(now.getDate())].join('-')+' '+pad(now.getHours())+':'+pad(now.getMinutes());
    const day=c?c.day:sky==='local'?now.getHours()>=6&&now.getHours()<18:sky==='day';
    const kind=c?c.weather:weather==='story'?(act===3?'snow':'rain'):weather;
    const label=c?c.label+' · '+kind+' · snapshot as of '+stamp+' '+c.zone:'Device clock '+stamp+' · '+sky+' sky · illustrated '+kind;
    return {day,weather:kind,dateSeed:Number(stamp.slice(0,10).replaceAll('-','')),label:[this.note,label].filter(Boolean).join(' ')};
  }
};
