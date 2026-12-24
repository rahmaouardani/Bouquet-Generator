import { useState, useRef} from 'react'
import Draggable from 'react-draggable'
import { Resizable } from 're-resizable'
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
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
  
  const bouquetRef = useRef(null);

  const handleDownloadPDF = async () => {
    if (!bouquetRef.current) return;
        const canvas = await html2canvas(bouquetRef.current, {
          useCors: true,
          scale: 2,
          backgroundColor:'#ffffff',
        });
        const imgData = canvas.toDataURL('image/png');

        const pdfSize = 200;
        const pdf = new jsPDF({
          orientation: 'p',
          unit:'mm',
          format:[pdfSize, pdfSize],
        });

        let topMargin = 12;
        if (noteText && noteText.trim() !== ''){
          pdf.setFontSize(14);
          pdf.setTextColor(50, 50, 50);
          const maxTextWidth = pdfSize - 24;
          const splitNote= pdf.splitTextToSize(noteText, maxTextWidth);
          pdf.text(splitNote, pdfSize / 2, 16, { align:'center'});
          const lineHeight = 6;
          topMargin = 16 + splitNote.length * lineHeight + 6;
        }

        const availableWidth = pdfSize - 20;
        const availableHeight = pdfSize - topMargin - 10;

        let imgWidth = availableWidth;
        let imgHeight = (canvas.height * imgWidth) / canvas.width;

        if (imgHeight > availableHeight) {
          imgHeight = availableHeight;
          imgWidth = (canvas.width * imgHeight) / canvas.height;
        }

        const xPos = (pdfSize - imgWidth) / 2;
        pdf.addImage(imgData, 'PNG', xPos, topMargin, imgWidth, imgHeight);
        pdf.save('my-bouquet.pdf');
  }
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
        ref={bouquetRef}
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
        <button className="shareLinkBtn" onClick={handleDownloadPDF}>
          Download PDF
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  )
}