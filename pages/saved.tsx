import {compose,isDress} from '../utils/outfits';
import React, { useRef, useState, useMemo, memo } from 'react';
import { createPortal } from 'react-dom';
import { Plus, X, Shirt, Footprints, Glasses, Watch, PackageOpen, Palette, Wand2 } from 'lucide-react';
import { Props, Item, Outfit } from '../types';
import {isCompatible} from '../utils/colors';



const SLOTS = [
  { id: 'headwear', label: 'Testa', icon: Glasses, categories: ['Headwear', 'Eyewear', 'Hat', 'Sunglasses'] },
  { id: 'top', label: 'Sopra / abito', icon: Shirt, categories: ['Top', 'One Piece', 'Outerwear', 'Upper-clothes', 'Dress'] },
  { id: 'bottom', label: 'Sotto', icon: Shirt, categories: ['Bottom', 'Pants', 'Skirt'], rotateIcon: 180 }, 
  { id: 'shoes', label: 'Scarpe', icon: Footprints, categories: ['Shoe', 'Left-shoe', 'Right-shoe'] },
  { id: 'accessory', label: 'Accessorio', icon: Watch, categories: ['Bag', 'Belt', 'Scarf', 'Accessory', 'Other'] }
];

export const Saved = ({ data, outfits = [], onSaveOutfit, onDeleteOutfit, dir, isAndroid }: Props) => {
  const [mode, setMode] = useState<'list' | 'create'>('list');
  const [activeSlot, setActiveSlot] = useState<string | null>(null);
  
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isLongPress = useRef(false);
  const [holding, setHolding] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  
  const prevCount = useRef(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const headerTextRef = useRef<HTMLDivElement>(null);
  const creatorRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);







 

  const currentInventory = useMemo(() => {
    if (!data || !activeSlot) return [];
    const slotDef = SLOTS.find(s => s.id === activeSlot);
    if (!slotDef) return [];
    
    let items = data.filter(item => slotDef.categories.includes(item.category || 'Other'));

    if (showSuggestions) {
      const otherColors = Object.entries(selections)
        .filter(([key]) => key !== activeSlot)
        .map(([, id]) => data.find(i => i.id === id)?.color)
        .filter(Boolean) as string[];

      if (otherColors.length > 0) {
        items = items.filter(item => {
          if (!item.color) return true;
          return otherColors.some(refColor => isCompatible(item.color!, refColor));
        });
      }
    }

    return items;
  }, [data, activeSlot, showSuggestions, selections]);

  const hasReferenceItems = useMemo(() => {
    if (!activeSlot) return false;
    return Object.keys(selections).some(key => key !== activeSlot);
  }, [selections, activeSlot]);

  const executeDelete = (id: string) => { onDeleteOutfit?.(id); };
  const startPress = (id: string) => {
    isLongPress.current = false;
    setHolding(id);
    timer.current = setTimeout(() => {
      isLongPress.current = true;
      if (navigator.vibrate) navigator.vibrate(50);
      
      if (isAndroid) {
          setPendingDelete(id);
      } else {
          if (window.confirm('Eliminare questo outfit?')) {
            executeDelete(id);
          }
      }
      setHolding(null);
    }, 400); 
  };

  const endPress = () => {
    if (timer.current) {
        clearTimeout(timer.current);
        timer.current = null;
    }
    setHolding(null);
  };

  const handleTapFit = (fit: Outfit) => {
      if (isLongPress.current) return;
      
      const map: Record<string, string> = {};
      fit.items.forEach(itemId => {
          const item = data?.find(i => i.id === itemId);
          if (item) {
              const slot = SLOTS.find(s => s.categories.includes(item.category || 'Other'));
              if (slot) {
                  map[slot.id] = itemId;
              } else if (item.category === 'Other') {
                  map['accessory'] = itemId; 
              }
          }
      });
      
      setSelections(map);
      setEditingId(fit.id);
      setMode('create');
  };

  const generateThumbnail = async (): Promise<string> => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const width = 600;
    const height = 800; 
    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);

    const loadImage = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Immagine non leggibile"));
        img.src = src;
    });

    const drawOrder = ['headwear', 'top', 'bottom', 'shoes', 'accessory'];
    const layoutConfig: Record<string, { x: number, y: number, w: number, rot: number }> = {
      headwear: { x: 300, y: 150, w: 200, rot: -5 },
      top:      { x: 300, y: 320, w: 280, rot: 2 },
      bottom:   { x: 300, y: 500, w: 260, rot: -2 },
      shoes:    { x: 300, y: 680, w: 220, rot: 4 },
      accessory:{ x: 480, y: 400, w: 180, rot: 15 } 
    };

    for (const slotId of drawOrder) {
      const itemId = selections[slotId];
      if (itemId) {
        const item = data?.find(i => i.id === itemId);
        if (item && item.src) {
          const img = await loadImage(item.src);
          const cfg = layoutConfig[slotId];
          
          ctx.save();
          ctx.translate(cfg.x, cfg.y);
          ctx.rotate(cfg.rot * Math.PI / 180);
          
          ctx.shadowColor = "rgba(0,0,0,0.1)";
          ctx.shadowBlur = 20;
          ctx.shadowOffsetY = 10;
          
          const aspect = img.width / img.height;
          const drawH = cfg.w / aspect;
          
          ctx.drawImage(img, -cfg.w/2, -drawH/2, cfg.w, drawH);
          ctx.restore();
        }
      }
    }

    return canvas.toDataURL('image/png');
  };

  const handleSave = async () => {
    try {
    const itemIds = Object.values(selections) as string[];
    if (itemIds.length === 0) return;

    const thumbnail = await generateThumbnail();
    const id = editingId || crypto.randomUUID();
    
    const at = editingId 
        ? (outfits.find(o => o.id === editingId)?.at || Date.now()) 
        : Date.now();

    const newOutfit: Outfit = {
      id,
      items: itemIds,
      thumbnail,
      at
    };

    if (onSaveOutfit) await onSaveOutfit(newOutfit);
    closeCreator();
    } catch { alert("Salvataggio non riuscito. Riprova."); }
  };

  const handleAutoGenerate=()=>{setSelections(compose(data||[]));setEditingId(null);setMode('create')};
  const complete=()=>setSelections(compose(data||[],selections));
  const closeCreator=()=>{setMode('list');setSelections({});setEditingId(null);setActiveSlot(null);setShowSuggestions(false)};
  const closeDrawer=()=>{setActiveSlot(null);setShowSuggestions(false)};
  const toggleSelection = (itemId: string) => {
    if (!activeSlot) return;
    setSelections(prev => {
      if (prev[activeSlot] === itemId) {
        const next = { ...prev };
        delete next[activeSlot];
        return next;
      }
      const next={...prev,[activeSlot]:itemId};
      if(activeSlot==='top'&&isDress(data?.find(i=>i.id===itemId)))delete next.bottom;
      if(activeSlot==='bottom'&&isDress(data?.find(i=>i.id===next.top)))delete next.top;
      return next;
    });
    closeDrawer();
  };

  return (
    <div ref={containerRef} className="min-h-full pb-32 bg-white dark:bg-black relative overflow-hidden select-none">
      
      <header className="pt-16 pb-4 sticky top-0 z-20 transition-all duration-300 bg-white/80 dark:bg-black/80 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-black/60">
        <div className="px-6 flex items-baseline justify-between pb-2">
          <div ref={headerTextRef} className="flex items-baseline justify-between w-full">
            <div className="flex items-baseline gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-black dark:text-white">
                Outfit
              </h1>
              <span className="text-zinc-400 font-mono text-xs">
                {outfits.length} OUTFIT
              </span>
            </div>
            
            <div className="flex items-center gap-1 -mr-2">
                {data && data.length > 0 && (
                    <button 
                        onClick={handleAutoGenerate}
                        className="p-2 text-zinc-800 dark:text-white active-shrink"
                        aria-label="Crea outfit automatico"
                    >
                        <Wand2 size={22} strokeWidth={2} />
                    </button>
                )}
                <button 
                  onClick={() => {
                      setSelections({});
                      setEditingId(null);
                      setMode('create');
                  }}
                  className="p-2 text-zinc-800 dark:text-white active-shrink"
                >
                  <Plus size={24} strokeWidth={2} /><span className="sr-only">Nuovo outfit</span>
                </button>
            </div>
          </div>
        </div>
      </header>

      <div className="will-change-transform">
        {outfits.length === 0 ? (
          <div className="px-6 flex flex-col items-center justify-center mt-32 gap-6">
            <div 
              onClick={() => setMode('create')}
              className="w-20 h-20 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center cursor-pointer hover:scale-105 transition-transform active:scale-95"
            >
              <Plus size={32} strokeWidth={1.5} className="text-zinc-300 dark:text-zinc-700" />
            </div>
            <div className="text-center space-y-2">
              <p className="text-zinc-500 dark:text-zinc-400 font-medium">Nessun outfit salvato</p>
              <p className="text-zinc-300 dark:text-zinc-600 text-sm max-w-[200px] leading-relaxed">
                Tocca + per comporre il primo outfit.
              </p>
            </div>
          </div>
        ) : (
          <div ref={gridRef} className="px-6 grid grid-cols-2 gap-4 mt-2">
            {outfits.map(fit => (
              <div key={fit.id} id={`fit-wrapper-${fit.id}`} className="select-none" style={{ WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }} onContextMenu={(e) => e.preventDefault()}>
                <div 
                  className={`
                    group relative aspect-[3/4] bg-zinc-50 dark:bg-zinc-900 rounded-[32px] overflow-hidden cursor-pointer isolate
                    transition-transform backface-hidden transform-gpu select-none
                    ${holding === fit.id 
                        ? 'scale-90 duration-200 ease-out' 
                        : 'scale-100 hover:scale-[1.03] duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]'
                    }
                  `}
                  onMouseDown={() => startPress(fit.id)}
                  onMouseUp={() => { endPress(); handleTapFit(fit); }}
                  onMouseLeave={endPress}
                  onTouchStart={() => startPress(fit.id)}
                  onTouchEnd={() => { endPress(); handleTapFit(fit); }}
                  onTouchMove={endPress}
                >
                    <div 
                       className={`
                          absolute inset-0 z-0 transition-transform duration-[400ms] ease-in pointer-events-none
                          ${holding === fit.id ? 'translate-y-0' : 'translate-y-full'}
                       `}
                       style={{
                          background: 'linear-gradient(to top, #71717aCC, transparent)' 
                       }}
                    />
  
                    <div className="relative z-10 w-full h-full pointer-events-none">
                        {fit.thumbnail ? (
                            <img src={fit.thumbnail} className="w-full h-full object-cover select-none" alt="outfit" draggable={false} />
                        ) : (
                            <div className="grid grid-cols-2 gap-1 h-full w-full p-2">
                                {fit.items.slice(0, 4).map(itemId => {
                                    const item = data?.find(i => i.id === itemId);
                                    if (!item) return null;
                                    return (
                                        <img key={itemId} src={item.src} className="w-full h-full object-contain bg-white dark:bg-zinc-800 rounded-lg" alt="" />
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
                <div className="row mt-2">
                  <button aria-label="Modifica outfit salvato" onClick={()=>{isLongPress.current=false;handleTapFit(fit)}}>Modifica</button>
                  <button aria-label="Elimina outfit salvato" onClick={()=>{if(confirm('Eliminare questo outfit?'))executeDelete(fit.id)}}>Elimina</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {mode === 'create' && createPortal(
        <div 
          ref={creatorRef} 
          className="fixed inset-0 z-[100] bg-white dark:bg-black flex flex-col pointer-events-none"
          style={{ pointerEvents: 'auto' }}
        >
           <header className="pt-16 pb-2 px-6 flex-shrink-0 z-10 bg-white/90 dark:bg-black/90 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-900">
            <div className="grid grid-cols-[1fr_auto_1fr] items-center pb-4">
              <button aria-label="Chiudi editor" onClick={closeCreator} className="justify-self-start p-2 -ml-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors">
                <X size={24} className="text-zinc-500" />
              </button>
              <h2 className="text-lg font-bold truncate">
                  {editingId ? 'Modifica outfit' : 'Nuovo outfit'}
              </h2>
              <button 
                onClick={handleSave}
                disabled={Object.keys(selections).length === 0}
                className="justify-self-end text-sm font-bold bg-black dark:bg-white text-white dark:text-black px-5 py-2.5 rounded-full disabled:opacity-50 transition-opacity"
              >
                Salva
              </button>
            </div>
          </header>

          <div className="flex-1 flex flex-col relative overflow-hidden">
            <button className="button secondary mx-6 my-2" onClick={complete}>Completa mantenendo i capi scelti</button>
            
            <div className="flex-1 overflow-y-auto overflow-x-hidden relative bg-zinc-50/50 dark:bg-zinc-900/30 pb-32">
              <div className="flex flex-col items-center pt-8 pb-12 w-full max-w-md mx-auto relative px-6">

                <div className="z-10 slot-anim w-full flex justify-center will-change-transform">
                  <Slot 
                     def={SLOTS[0]} 
                     selectedId={selections['headwear']} 
                     data={data} 
                     onClick={() => setActiveSlot('headwear')}
                     className="rotate-[-3deg]"
                  />
                </div>

                <div className="-mt-4 z-20 w-[90%] slot-anim flex justify-center will-change-transform">
                  <Slot 
                     def={SLOTS[1]} 
                     selectedId={selections['top']} 
                     data={data} 
                     onClick={() => setActiveSlot('top')}
                     className="rotate-[2deg] w-full"
                     isBig
                  />
                </div>

                <div className="-mt-6 z-30 w-[85%] slot-anim flex justify-center will-change-transform">
                  <Slot 
                     def={SLOTS[2]} 
                     selectedId={selections['bottom']} 
                     data={data} 
                     onClick={() => setActiveSlot('bottom')}
                     className="rotate-[-2deg] w-full"
                     isBig
                  />
                </div>

                 <div className="-mt-6 z-40 w-[70%] slot-anim flex justify-center will-change-transform">
                   <Slot 
                     def={SLOTS[3]} 
                     selectedId={selections['shoes']} 
                     data={data} 
                     onClick={() => setActiveSlot('shoes')}
                     className="rotate-[3deg] w-full"
                  />
                 </div>

                 <div className="absolute right-4 top-[40%] z-50 slot-anim will-change-transform">
                    <Slot 
                        def={SLOTS[4]} 
                        selectedId={selections['accessory']} 
                        data={data} 
                        onClick={() => setActiveSlot('accessory')}
                        className="rotate-[12deg] w-24 h-24"
                        isFloating
                    />
                 </div>

              </div>
            </div>

            {activeSlot && (
                <div 
                    ref={drawerRef}
                    className="absolute inset-x-0 bottom-0 top-[40%] bg-white dark:bg-zinc-950 rounded-t-[32px] shadow-2xl flex flex-col z-50 border-t border-zinc-100 dark:border-zinc-900 will-change-transform transform-gpu"
                >
                    <div className="px-6 py-4 border-b border-zinc-100 dark:border-zinc-900 flex items-center justify-between shrink-0">
                        <span className="font-semibold text-lg">{SLOTS.find(s => s.id === activeSlot)?.label}</span>
                        
                        <div className="flex items-center gap-2">
                          {hasReferenceItems && (
                            <button 
                                onClick={() => setShowSuggestions(!showSuggestions)}
                                className={`
                                  p-2 rounded-full transition-all duration-300 flex items-center gap-2
                                  ${showSuggestions 
                                    ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400' 
                                    : 'bg-zinc-100 dark:bg-zinc-900 text-zinc-500 hover:bg-zinc-200 dark:hover:bg-zinc-800'}
                                `}
                            >
                                <Palette size={18} />
                            </button>
                          )}
                          <button aria-label="Chiudi selezione" onClick={closeDrawer} className="p-2 bg-zinc-100 dark:bg-zinc-900 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors">
                              <X size={18} />
                          </button>
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-4">
                        {currentInventory.length === 0 ? (
                             <div className="h-full flex flex-col items-center justify-center text-zinc-400 space-y-4">
                                <PackageOpen size={48} strokeWidth={1} className="text-zinc-300 dark:text-zinc-700" />
                                <p>{showSuggestions ? 'Nessun capo compatibile.' : 'Nessun capo in questa categoria.'}</p>
                             </div>
                        ) : (
                            <div className="grid grid-cols-3 gap-3">
                                {currentInventory.map(item => (
                                    <button 
                                        key={item.id}
                                        aria-label={item.name || item.category} onClick={() => toggleSelection(item.id)}
                                        className={`
                                            aspect-square rounded-2xl bg-zinc-50 dark:bg-zinc-900 p-2 relative overflow-hidden active:scale-95 transition-transform
                                            ${selections[activeSlot] === item.id ? 'ring-2 ring-black dark:ring-white' : ''}
                                        `}
                                    >
                                        <img src={item.src} className="w-full h-full object-contain" alt={item.name||item.category} loading="lazy" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            {activeSlot && (
                <div 
                    className="absolute inset-0 bg-black/20 z-40 transition-opacity duration-300" 
                    onClick={closeDrawer}
                />
            )}

          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

const Slot = memo(({ def, selectedId, data, onClick, className, isBig, isFloating }: any) => {
    const item = data?.find((i: Item) => i.id === selectedId);
    
    return (
        <button
            aria-label={def.label}
            onClick={onClick}
            className={`
                relative bg-white dark:bg-zinc-800 shadow-lg border-4 border-white dark:border-zinc-700
                flex items-center justify-center overflow-hidden transition-transform active:scale-95
                ${isFloating ? 'rounded-2xl' : 'rounded-[32px]'}
                ${isBig ? 'aspect-[4/3] max-w-[300px]' : 'aspect-square w-40'}
                ${className}
            `}
        >
            {item ? (
                <img src={item.src} className="w-full h-full object-contain p-2" alt="" />
            ) : (
                <div className="flex flex-col items-center justify-center text-zinc-300 dark:text-zinc-600 gap-2">
                     <def.icon 
                        size={isBig ? 40 : 32} 
                        strokeWidth={1.5} 
                        style={def.rotateIcon ? { transform: `rotate(${def.rotateIcon}deg)` } : undefined}
                     />
                </div>
            )}
            
            {!item && (
                 <div className="absolute inset-0 bg-zinc-50/50 dark:bg-zinc-900/50 hover:bg-transparent transition-colors" />
            )}
        </button>
    );
});
