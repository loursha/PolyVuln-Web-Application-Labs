export default function Gallery() {
  const items = [['art-day.svg','Art Day 2026'],['sports-day.svg','Annual Sports Day'],['diwali.svg','Diwali Celebration'],['xmas.svg','Christmas Party']];
  return <><div className="page-head"><div className="wrap"><h1>Gallery</h1><p>Moments from our classrooms and events.</p></div></div>
    <div className="wrap section" style={{paddingTop:20}}><div className="gallery-grid">
      {items.map(([src,title])=><div className="gallery-item" key={src}><img src={`/gallery/${src}`} alt={title}/><p>{title}</p></div>)}
    </div></div></>;
}
