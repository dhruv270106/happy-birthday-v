import React, {useEffect, useRef, useState} from 'react';
import './mixtape.css';

const dir = import.meta.env.BASE_URL + 'assets/music/';
const tracks = [
  ['Tu Chaand Meri Raaton Ka', 222],
  ['Har Janam Tujhe Hi Chunu', 228],
  ['Kuch Yun Hua Ishq Tera', 400.944],
].map(([name, length]) => ({name, length, src: dir + name + '.mp3', art: dir + name + '.jpg'}));

const clock = t => Math.floor(t/60) + ':' + String(Math.floor(t%60)).padStart(2,'0');
function Icon({name}) {
  const paths = {
    play:'M6 3v18l15-9z', pause:'M5 4h5v16H5zM14 4h5v16h-5z',
    next:'M4 4v16l12-8zM17 4h3v16h-3z', previous:'M20 4v16L8 12zM4 4h3v16H4z',
    save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4'
  };
  return <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24">
    <path d={paths[name]} fill={name==='save'?'none':'currentColor'} stroke="currentColor"
      strokeWidth={name==='save'?1.8:0.6} strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
}

export default function Mixtape({selectSong}) {
  const player = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [failed, setFailed] = useState(false);
  const track = tracks[index];

  useEffect(() => {
    const el = player.current;
    return () => {
      el.pause();
      el.removeAttribute('src');
      el.load();
      selectSong(false);
    };
  }, []);

  function play(n) {
    const el = player.current;
    if (n === index && !el.paused) return el.pause();
    selectSong(true);
    if (n !== index || !el.src || el.error) {
      el.src = tracks[n].src;
      setIndex(n);
      setTime(0);
    }
    setFailed(false);
    el.play().catch(err => {
      if (err.name !== 'AbortError' && player.current) {
        setFailed(true);
        selectSong(false);
      }
    });
  }

  return <div className={'mix' + (playing?' spinning':'')}>
    <audio ref={player} onPlaying={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onTimeUpdate={e=>setTime(e.currentTarget.currentTime)}
      onEnded={()=>{setPlaying(false);selectSong(false)}}/>
    <div className="sleeve" aria-hidden="true">
      <div className="vinyl"><img src={track.art} alt=""/></div>
      <img key={index} className="cover" src={track.art} alt=""/>
    </div>
    <div className="track-name" aria-live="polite">{track.name}</div>
    <div className="timeline">
      {clock(time)}
      <input type="range" aria-label="Song position" min="0" max={track.length} step="0.1" value={time}
        style={{'--progress':time/track.length*100+'%'}}
        onChange={e=>{
          const el=player.current;
          if(!el.src) el.src=track.src;
          el.currentTime=Number(e.target.value);
          setTime(el.currentTime);
        }}/>
      {clock(track.length)}
    </div>
    <div className="transport">
      <button aria-label="Previous song" onClick={()=>play((index+2)%3)}><Icon name="previous"/></button>
      <button className="listen" aria-label={playing?'Pause':'Play'} onClick={()=>play(index)}><Icon name={playing?'pause':'play'}/></button>
      <button aria-label="Next song" onClick={()=>play((index+1)%3)}><Icon name="next"/></button>
    </div>
    {failed && <small role="alert">Couldn’t play this song. Tap play to retry.</small>}
    <div className="tracklist">
      {tracks.map((t,n)=><div key={t.name} className={index===n?'selected':''}>
        <button onClick={()=>play(n)} aria-label={(index===n && playing?'Pause ':'Play ')+t.name}>
          <img src={t.art} alt=""/><span>{t.name}</span><Icon name={index===n && playing?'pause':'play'}/>
        </button>
        <a href={t.src} download={t.name+'.mp3'} aria-label={'Download '+t.name}>
          <Icon name="save"/><span>Download</span>
        </a>
      </div>)}
    </div>
  </div>
}
