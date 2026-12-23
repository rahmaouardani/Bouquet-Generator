import { useState, useRef, useEffect} from 'react'
import Draggable from 'react-draggable'
import { Resizable } from 're-resizable'
import './App.css'

function FlowerItem({ flower }) {
  const nodeRef = useRef(null)

  return (
    <Draggable
      nodeRef={nodeRef}
      defaultPosition={{ x: flower.x, y: flower.y }}
      handle=".dragHandle"
    >
      <div
        ref={nodeRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          cursor: 'grab',
          touchAction: 'none'
        }}
      >
        <Resizable
          defaultSize={{ width: 200, height: 200 }}
          lockAspectRatio={true}
          enable={{
            top: false,
            right: false,
            bottom: false,
            left: false,
            topRight: false,
            bottomRight: false,
            bottomLeft: false,
            topLeft: true,
          }}
          handleStyles={{
            topLeft: {
              width: '14px',
              height: '14px',
              right: '0px',
              bottom: '0px',
              background: 'rgba(255, 255, 255, 0.8)',
              border: '1px solid #999',
              borderRadius: '50%',
              cursor: 'nwse-resize',
            },
          }}
        >
          <div
            className="dragHandle"
            style={{
              width: '100%',
              height: '100%',
              backgroundImage: `url(${flower.src})`,
              backgroundSize: 'contain',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'center',
            }}
          />
        </Resizable>
      </div>
    </Draggable>
  )
}

export default function App() {
  const [flowers, setFlowers] = useState([])
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [copied, setCopied] = useState(false);


  useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const shared = params.get("b");
  if (!shared) return;

  try {
    
    const json = decodeURIComponent(escape(atob(shared)));
    const data = JSON.parse(json);
    if (data.flowers) setFlowers(data.flowers);
    if (data.note) setNoteText(data.note);
  } catch (err) {
    console.error("Could not load shared bouquet", err);
  }
}, []);


const handleCopyLink = () => {
  const payload = JSON.stringify({
    flowers: flowers, 
    note: noteText,
  });
  const encoded = btoa(unescape(encodeURIComponent(payload)));
  const url = `${window.location.origin}${window.location.pathname}?b=${encoded}`;

  navigator.clipboard.writeText(url);
  setCopied(true);
  setTimeout(() => setCopied(false), 2000);
};
  const flowerChoices = [
    "/image/flower1.png",
    "/image/flower2.png",
    "/image/flower3.png",
    "/image/flower4.png",
    "/image/flower5.png",
    "/image/flower6.png",
    "/image/flower7.png"
  ]

  return (
    <div className="app">
      <h1>Bouquet Generator</h1>
      <button
        className="undoButton"
        onClick={() => setFlowers((prev) => prev.slice(0, -1))}
        disabled={flowers.length === 0}
      >
        <img src="/image/undo.png" alt="Undo" className="undoIcon" />
      </button>
      <div
        className="bouquetStage"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const src = e.dataTransfer.getData('flowerSrc')
          if (!src) return

          const rect = e.currentTarget.getBoundingClientRect()
          const x = e.clientX - rect.left
          const y = e.clientY - rect.top

          setFlowers([...flowers, { id: Date.now(), src, x, y }])
        }}
      >
        <img src="/image/bouquetTop.png" alt="" className="bouquetTop" />
        <div className="flowerLayer">
          {flowers.map((flower) => (
            <FlowerItem key={flower.id} flower={flower} />
          ))}
        </div>
        <img src="/image/bouquetBottom.png" alt="" className="bouquetBottom" />
      </div>
      <div className="flowerTray">
        {flowerChoices.map((src) => (
          <img
            key={src}
            src={src}
            alt=""
            className="trayFlower"
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData('flowerSrc', src)
            }}
          />
        ))}
      </div>
      
<button
  className="envelopeButton"
  onClick={() => setIsNoteOpen(true)}
  title="Write a note"
>
  <img src="/image/envolope.png" alt="Open note" />
</button>
{isNoteOpen && (
  <div className="noteOverlay" onClick={() => setIsNoteOpen(false)}>
    <div className="noteFrame" onClick={(e) => e.stopPropagation()}>
      <button className="closeNote" onClick={() => setIsNoteOpen(false)}>
        ✕
      </button>
      <textarea
        className="noteTextarea"
        placeholder="Write your note here..."
        value={noteText}
        onChange={(e) => setNoteText(e.target.value)}
      />

      <div className="noteActions">
        <button className="saveNoteBtn" onClick={() => setIsNoteOpen(false)}>
          Save Note
        </button>
        <button className="shareLinkBtn" onClick={handleCopyLink}>
          {copied ? "Link Copied!" : "Copy Share Link"}
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  )
}