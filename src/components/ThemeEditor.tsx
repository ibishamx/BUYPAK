import React, { useState } from 'react';
import { StoreTheme, Section, Product } from '../types';
import { Eye, EyeOff, Trash2, Copy, ArrowUp, ArrowDown, Laptop, Tablet, Phone, ZoomIn, ZoomOut, Plus, RotateCcw, Save, Check, Palette, Type, LayoutGrid } from 'lucide-react';

interface ThemeEditorProps {
  theme: StoreTheme;
  products: Product[];
  onUpdateTheme: (newTheme: StoreTheme) => void;
}

export default function ThemeEditor({ theme, products, onUpdateTheme }: ThemeEditorProps) {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [zoom, setZoom] = useState(100);
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [activeRightTab, setActiveRightTab] = useState<'sections' | 'styles'>('sections');

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const updateSectionSettings = (sectionId: string, settings: Record<string, any>) => {
    const updatedSections = theme.sections.map(sec => 
      sec.id === sectionId ? { ...sec, settings: { ...sec.settings, ...settings } } : sec
    );
    onUpdateTheme({ ...theme, sections: updatedSections });
  };

  const toggleSectionHide = (sectionId: string) => {
    const updatedSections = theme.sections.map(sec => 
      sec.id === sectionId ? { ...sec, isHidden: !sec.isHidden } : sec
    );
    onUpdateTheme({ ...theme, sections: updatedSections });
  };

  const moveSection = (index: number, direction: 'up' | 'down') => {
    const newSections = [...theme.sections];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newSections.length) return;
    
    // Swap
    const temp = newSections[index];
    newSections[index] = newSections[targetIndex];
    newSections[targetIndex] = temp;

    onUpdateTheme({ ...theme, sections: newSections });
  };

  const duplicateSection = (section: Section) => {
    const index = theme.sections.findIndex(s => s.id === section.id);
    if (index === -1) return;
    const newSec: Section = {
      ...section,
      id: 'sec-' + Math.random().toString(36).substr(2, 9),
      title: `${section.title} (Copy)`
    };
    const newSections = [...theme.sections];
    newSections.splice(index + 1, 0, newSec);
    onUpdateTheme({ ...theme, sections: newSections });
  };

  const deleteSection = (sectionId: string) => {
    const updatedSections = theme.sections.filter(sec => sec.id !== sectionId);
    onUpdateTheme({ ...theme, sections: updatedSections });
    if (activeSectionId === sectionId) setActiveSectionId(null);
  };

  const addSection = (type: Section['type']) => {
    const newSec: Section = {
      id: 'sec-' + Math.random().toString(36).substr(2, 9),
      type,
      title: type.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
      isHidden: false,
      settings: getNewSectionDefaultSettings(type)
    };
    onUpdateTheme({ ...theme, sections: [...theme.sections, newSec] });
    setActiveSectionId(newSec.id);
  };

  const getNewSectionDefaultSettings = (type: Section['type']): Record<string, any> => {
    switch (type) {
      case 'announcement':
        return { text: '✨ Flash Sale active! Use coupon CODE on checkout! ✨', bgColor: theme.colors.primary, textColor: '#ffffff' };
      case 'hero':
        return { title: 'Discover Modern Aesthetics', subtitle: 'Browse our highly curated catalog crafted for premium quality.', buttonText: 'Explore Now', imageUrl: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=1000&q=80', overlayOpacity: 30, alignment: 'center' };
      case 'featured_products':
        return { title: 'Trending Bestsellers', subtitle: 'Explore the high-demand items loved across Pakistan.', columns: 4, limit: 4 };
      case 'testimonials':
        return { title: 'Customer Feedback', items: [{ name: 'Haris Ali', text: 'Stunning service! Fast shipping, pristine packaging.', rating: 5 }] };
      case 'faqs':
        return { title: 'FAQs', items: [{ question: 'Do you ship to FATA/AJK?', answer: 'Yes, we provide nationwide Cash on Delivery service through Leopards Courier.' }] };
      default:
        return { title: 'New Custom Section' };
    }
  };

  return (
    <div className="h-[calc(100vh-80px)] grid grid-cols-1 lg:grid-cols-12 overflow-hidden bg-gray-100" id="theme-editor-container">
      
      {/* LEFT COLUMN: Section Architecture Tree & Adding Sections */}
      <div className="lg:col-span-3 bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div>
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider font-mono">Store Sections</h3>
            <p className="text-[10px] text-gray-400 font-sans mt-0.5">Drag, toggle, and re-order sections</p>
          </div>
          <button 
            onClick={handleSave} 
            className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-all shadow-xs cursor-pointer"
          >
            {isSaved ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
            {isSaved ? 'Published' : 'Publish'}
          </button>
        </div>

        {/* Sections Tree */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {theme.sections.map((section, index) => (
            <div 
              key={section.id}
              onClick={() => setActiveSectionId(section.id)}
              className={`p-3 rounded-lg border transition-all cursor-pointer ${
                activeSectionId === section.id 
                  ? 'border-indigo-500 bg-indigo-50/20 shadow-xs' 
                  : 'border-gray-200 hover:border-gray-300 bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 overflow-hidden">
                  <span className="text-[10px] font-bold font-mono text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded uppercase">
                    {section.type.substring(0, 4)}
                  </span>
                  <span className={`text-xs font-bold text-gray-800 truncate ${section.isHidden ? 'line-through text-gray-400' : ''}`}>
                    {section.title}
                  </span>
                </div>

                {/* Section Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <button 
                    onClick={(e) => { e.stopPropagation(); toggleSectionHide(section.id); }}
                    className="p-1 hover:bg-gray-100 rounded text-gray-500 hover:text-gray-900 transition-all"
                  >
                    {section.isHidden ? <EyeOff className="w-3.5 h-3.5 text-red-500" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); moveSection(index, 'up'); }}
                    disabled={index === 0}
                    className="p-1 hover:bg-gray-100 rounded text-gray-500 disabled:opacity-20"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); moveSection(index, 'down'); }}
                    disabled={index === theme.sections.length - 1}
                    className="p-1 hover:bg-gray-100 rounded text-gray-500 disabled:opacity-20"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Add Section dropdown */}
          <div className="border-t border-gray-100 pt-4 space-y-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">Insert Section</span>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => addSection('announcement')} className="p-2 border border-dashed border-gray-200 hover:border-gray-400 hover:bg-gray-50 text-[11px] font-semibold text-gray-600 rounded-lg flex items-center gap-1 justify-center transition-all cursor-pointer">
                <Plus className="w-3 h-3" /> Announcement
              </button>
              <button onClick={() => addSection('hero')} className="p-2 border border-dashed border-gray-200 hover:border-gray-400 hover:bg-gray-50 text-[11px] font-semibold text-gray-600 rounded-lg flex items-center gap-1 justify-center transition-all cursor-pointer">
                <Plus className="w-3 h-3" /> Hero Banner
              </button>
              <button onClick={() => addSection('featured_products')} className="p-2 border border-dashed border-gray-200 hover:border-gray-400 hover:bg-gray-50 text-[11px] font-semibold text-gray-600 rounded-lg flex items-center gap-1 justify-center transition-all cursor-pointer">
                <Plus className="w-3 h-3" /> Featured Prods
              </button>
              <button onClick={() => addSection('testimonials')} className="p-2 border border-dashed border-gray-200 hover:border-gray-400 hover:bg-gray-50 text-[11px] font-semibold text-gray-600 rounded-lg flex items-center gap-1 justify-center transition-all cursor-pointer">
                <Plus className="w-3 h-3" /> Testimonials
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MIDDLE COLUMN: Device Preview Simulator */}
      <div className="lg:col-span-6 flex flex-col h-full overflow-hidden border-r border-l border-gray-200/80 bg-gray-100">
        {/* Simulator controls */}
        <div className="p-3 bg-white border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-1 bg-gray-100 p-0.5 rounded-lg">
            <button 
              onClick={() => setDevice('desktop')}
              className={`p-1.5 rounded-md ${device === 'desktop' ? 'bg-white text-gray-800 shadow-xs' : 'text-gray-400 hover:text-gray-700'}`}
              title="Desktop View"
            >
              <Laptop className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setDevice('tablet')}
              className={`p-1.5 rounded-md ${device === 'tablet' ? 'bg-white text-gray-800 shadow-xs' : 'text-gray-400 hover:text-gray-700'}`}
              title="Tablet View"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setDevice('mobile')}
              className={`p-1.5 rounded-md ${device === 'mobile' ? 'bg-white text-gray-800 shadow-xs' : 'text-gray-400 hover:text-gray-700'}`}
              title="Mobile View"
            >
              <Phone className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setZoom(Math.max(50, zoom - 10))} className="p-1 hover:bg-gray-100 rounded text-gray-500"><ZoomOut className="w-4 h-4" /></button>
            <span className="text-[11px] font-bold font-mono text-gray-500 w-8 text-center">{zoom}%</span>
            <button onClick={() => setZoom(Math.min(120, zoom + 10))} className="p-1 hover:bg-gray-100 rounded text-gray-500"><ZoomIn className="w-4 h-4" /></button>
            <button onClick={() => setZoom(100)} className="p-1 hover:bg-gray-100 rounded text-gray-400" title="Reset Zoom"><RotateCcw className="w-3.5 h-3.5" /></button>
          </div>
        </div>

        {/* Live Visual Render */}
        <div className="flex-1 overflow-y-auto p-6 flex justify-center items-start">
          <div 
            style={{ 
              width: device === 'mobile' ? '375px' : device === 'tablet' ? '768px' : '100%',
              maxWidth: '100%',
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              borderColor: '#1e293b',
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
              fontFamily: theme.fontSans
            }}
            className={`border shadow-2xl rounded-xl overflow-hidden min-h-[600px] flex flex-col transition-all`}
          >
            {/* RENDER THEME SECTIONS */}
            {theme.sections.map((section) => {
              if (section.isHidden) return null;

              switch (section.type) {
                case 'announcement':
                  return (
                    <div 
                      key={section.id}
                      style={{ backgroundColor: section.settings.bgColor || theme.colors.primary, color: section.settings.textColor || '#ffffff' }}
                      className="py-1.5 px-4 text-center text-[10px] md:text-xs font-semibold leading-relaxed"
                    >
                      {section.settings.text}
                    </div>
                  );

                case 'header':
                  return (
                    <header 
                      key={section.id}
                      style={{ borderBottomColor: theme.colors.border, backgroundColor: theme.colors.card }}
                      className="px-6 py-4 border-b flex justify-between items-center"
                    >
                      <h1 style={{ fontFamily: theme.fontDisplay, color: theme.colors.primary }} className="text-lg font-black tracking-wider">
                        {section.settings.logoText || theme.name}
                      </h1>
                      <nav className="hidden md:flex items-center gap-5">
                        {(section.settings.navItems || ['Home', 'Catalog', 'About', 'Contact']).map((nav: string) => (
                          <span key={nav} className="text-xs font-medium cursor-pointer hover:underline text-gray-600">
                            {nav}
                          </span>
                        ))}
                      </nav>
                      <div className="text-[11px] font-bold border rounded px-2.5 py-1 flex items-center gap-1 border-gray-200">
                        🛒 Cart (0)
                      </div>
                    </header>
                  );

                case 'hero':
                  const alignmentClass = section.settings.alignment === 'left' ? 'text-left justify-start' : section.settings.alignment === 'right' ? 'text-right justify-end' : 'text-center justify-center';
                  return (
                    <div 
                      key={section.id}
                      style={{ 
                        backgroundImage: `linear-gradient(rgba(0,0,0,${(section.settings.overlayOpacity || 40) / 100}), rgba(0,0,0,${(section.settings.overlayOpacity || 40) / 100})), url(${section.settings.imageUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center'
                      }}
                      className="h-[280px] md:h-[340px] flex items-center px-8 text-white relative"
                    >
                      <div className={`w-full max-w-xl space-y-3.5 ${alignmentClass} flex flex-col`}>
                        <h2 style={{ fontFamily: theme.fontDisplay }} className="text-2xl md:text-4xl font-extrabold leading-tight tracking-tight">
                          {section.settings.title}
                        </h2>
                        <p className="text-xs md:text-sm text-gray-100 max-w-lg leading-relaxed">
                          {section.settings.subtitle}
                        </p>
                        <button 
                          style={{ backgroundColor: theme.colors.primary, borderRadius: theme.borderRadius }}
                          className="px-5 py-2 text-xs font-bold text-white hover:opacity-90 w-fit"
                        >
                          {section.settings.buttonText}
                        </button>
                      </div>
                    </div>
                  );

                case 'collections':
                  return (
                    <div key={section.id} className="p-8 space-y-6">
                      <h3 style={{ fontFamily: theme.fontDisplay }} className="text-center text-lg md:text-xl font-bold tracking-tight">
                        {section.settings.title}
                      </h3>
                      <div className="grid grid-cols-3 gap-4">
                        {(section.settings.items || []).map((coll: any, idx: number) => (
                          <div key={idx} className="relative rounded-lg overflow-hidden h-32 group cursor-pointer border border-gray-200">
                            <img src={coll.image} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                            <div className="absolute inset-0 bg-black/30 flex items-end p-3 text-white font-bold text-xs">
                              {coll.title}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );

                case 'featured_products':
                  return (
                    <div key={section.id} className="p-8 bg-white/50 space-y-6">
                      <div className="text-center space-y-1">
                        <h3 style={{ fontFamily: theme.fontDisplay }} className="text-lg md:text-xl font-bold tracking-tight">
                          {section.settings.title}
                        </h3>
                        <p className="text-xs text-gray-500">{section.settings.subtitle}</p>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {products.slice(0, section.settings.limit || 4).map((p) => (
                          <div 
                            key={p.id} 
                            style={{ borderRadius: theme.borderRadius, backgroundColor: theme.colors.card }}
                            className="border border-gray-200 overflow-hidden group hover:shadow-xs transition-all flex flex-col"
                          >
                            <div className="aspect-square bg-gray-100 overflow-hidden">
                              <img src={p.images[0]} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                            </div>
                            <div className="p-3 flex-1 flex flex-col justify-between">
                              <div className="space-y-1">
                                <span className="text-[9px] uppercase font-bold text-gray-400 font-mono">{p.brand}</span>
                                <h4 className="text-xs font-semibold text-gray-800 line-clamp-1">{p.title}</h4>
                              </div>
                              <div className="flex justify-between items-center mt-3">
                                <span className="text-xs font-bold text-indigo-600">Rs. {p.price.toLocaleString()}</span>
                                <span className="text-[10px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold font-mono">COD</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );

                case 'testimonials':
                  return (
                    <div key={section.id} className="p-8 space-y-6 border-t border-b border-gray-100">
                      <h3 style={{ fontFamily: theme.fontDisplay }} className="text-center text-lg md:text-xl font-bold tracking-tight">
                        {section.settings.title}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {(section.settings.items || []).map((test: any, idx: number) => (
                          <div key={idx} className="p-4 bg-white border border-gray-100 rounded-lg shadow-2xs space-y-2">
                            <div className="flex text-amber-500 text-xs">{"★".repeat(test.rating || 5)}</div>
                            <p className="text-xs text-gray-600 leading-relaxed font-sans italic">"{test.text}"</p>
                            <span className="block text-[10px] font-bold text-gray-800 font-mono">— {test.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );

                case 'faqs':
                  return (
                    <div key={section.id} className="p-8 bg-gray-50 space-y-6">
                      <h3 style={{ fontFamily: theme.fontDisplay }} className="text-center text-lg md:text-xl font-bold tracking-tight">
                        {section.settings.title}
                      </h3>
                      <div className="space-y-3 max-w-xl mx-auto">
                        {(section.settings.items || []).map((faq: any, idx: number) => (
                          <div key={idx} className="p-3.5 bg-white border border-gray-200 rounded-lg space-y-1">
                            <h4 className="text-xs font-bold text-gray-800 flex items-center gap-1.5">❓ {faq.question}</h4>
                            <p className="text-xs text-gray-500 leading-relaxed pl-4">{faq.answer}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );

                case 'footer':
                  return (
                    <footer 
                      key={section.id} 
                      style={{ backgroundColor: theme.colors.secondary, color: '#94a3b8' }} 
                      className="p-8 text-xs space-y-6 mt-auto border-t border-slate-800"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <h4 className="font-bold text-white uppercase tracking-wider">{theme.name}</h4>
                          <p className="leading-relaxed text-[11px]">{section.settings.aboutText}</p>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-bold text-white uppercase tracking-wider">Secure Shopping</h4>
                          <span className="inline-block bg-slate-800 text-[10px] font-bold text-indigo-500 px-2 py-0.5 rounded uppercase tracking-wide">
                            🇵🇰 Cash on Delivery Nationwide
                          </span>
                        </div>
                        <div className="space-y-2">
                          <h4 className="font-bold text-white uppercase tracking-wider">Contact Store</h4>
                          <p className="text-[11px] leading-relaxed">
                            📍 {section.settings.address}<br />
                            ✉️ {section.settings.email}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-slate-800 pt-4 text-center text-[10px]">
                        © 2026 {theme.name}. Powered elegantly by BuyPak.pk
                      </div>
                    </footer>
                  );

                default:
                  return null;
              }
            })}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Settings Panel (Active section settings OR overall theme colors/fonts) */}
      <div className="lg:col-span-3 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
        {/* Tab Selection */}
        <div className="flex border-b border-gray-100 p-2 bg-gray-50/50">
          <button 
            onClick={() => setActiveRightTab('sections')}
            className={`flex-1 py-1.5 text-xs font-bold font-sans flex justify-center items-center gap-1 rounded-md transition-all ${
              activeRightTab === 'sections' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-400'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Section Props
          </button>
          <button 
            onClick={() => setActiveRightTab('styles')}
            className={`flex-1 py-1.5 text-xs font-bold font-sans flex justify-center items-center gap-1 rounded-md transition-all ${
              activeRightTab === 'styles' ? 'bg-white text-gray-900 shadow-2xs' : 'text-gray-400'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            Theme Style
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeRightTab === 'sections' ? (
            activeSectionId ? (
              (() => {
                const activeSec = theme.sections.find(s => s.id === activeSectionId);
                if (!activeSec) return <div className="text-xs text-gray-400">Select a section on the left to edit properties.</div>;
                
                return (
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <h4 className="text-xs font-bold text-gray-900 font-mono uppercase">Section Properties</h4>
                      <div className="flex items-center gap-1">
                        <button onClick={() => duplicateSection(activeSec)} className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-50 rounded" title="Duplicate"><Copy className="w-3.5 h-3.5" /></button>
                        <button onClick={() => deleteSection(activeSec.id)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded" title="Delete"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Administrative Label</label>
                        <input 
                          type="text" 
                          value={activeSec.title} 
                          onChange={(e) => {
                            const updated = theme.sections.map(s => s.id === activeSec.id ? { ...s, title: e.target.value } : s);
                            onUpdateTheme({ ...theme, sections: updated });
                          }}
                          className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                        />
                      </div>

                      {/* Section Specific Fields */}
                      {activeSec.type === 'announcement' && (
                        <>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Promo Text</label>
                            <input 
                              type="text" 
                              value={activeSec.settings.text || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { text: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">BG Color</label>
                              <input 
                                type="color" 
                                value={activeSec.settings.bgColor || theme.colors.primary} 
                                onChange={(e) => updateSectionSettings(activeSec.id, { bgColor: e.target.value })}
                                className="w-full h-8 border border-gray-200 rounded cursor-pointer"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Text Color</label>
                              <input 
                                type="color" 
                                value={activeSec.settings.textColor || '#ffffff'} 
                                onChange={(e) => updateSectionSettings(activeSec.id, { textColor: e.target.value })}
                                className="w-full h-8 border border-gray-200 rounded cursor-pointer"
                              />
                            </div>
                          </div>
                        </>
                      )}

                      {activeSec.type === 'header' && (
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Logo Text Brand</label>
                          <input 
                            type="text" 
                            value={activeSec.settings.logoText || ''} 
                            onChange={(e) => updateSectionSettings(activeSec.id, { logoText: e.target.value })}
                            className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                          />
                        </div>
                      )}

                      {activeSec.type === 'hero' && (
                        <>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Headline</label>
                            <input 
                              type="text" 
                              value={activeSec.settings.title || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { title: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Sub-headline</label>
                            <textarea 
                              value={activeSec.settings.subtitle || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { subtitle: e.target.value })}
                              rows={3}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs leading-normal"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Button CTA Text</label>
                            <input 
                              type="text" 
                              value={activeSec.settings.buttonText || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { buttonText: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Hero Image URL</label>
                            <input 
                              type="text" 
                              value={activeSec.settings.imageUrl || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { imageUrl: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Overlay Opacity (%)</label>
                            <input 
                              type="range" min="0" max="90" 
                              value={activeSec.settings.overlayOpacity || 30} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { overlayOpacity: Number(e.target.value) })}
                              className="w-full accent-indigo-600"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Text Alignment</label>
                            <select 
                              value={activeSec.settings.alignment || 'center'} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { alignment: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs bg-white"
                            >
                              <option value="left">Align Left</option>
                              <option value="center">Align Center</option>
                              <option value="right">Align Right</option>
                            </select>
                          </div>
                        </>
                      )}

                      {activeSec.type === 'featured_products' && (
                        <>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Section Header</label>
                            <input 
                              type="text" 
                              value={activeSec.settings.title || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { title: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Subtitle</label>
                            <input 
                              type="text" 
                              value={activeSec.settings.subtitle || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { subtitle: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Product Display Cap</label>
                            <input 
                              type="number" min="2" max="12" 
                              value={activeSec.settings.limit || 4} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { limit: Number(e.target.value) })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                            />
                          </div>
                        </>
                      )}

                      {activeSec.type === 'footer' && (
                        <>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">About Store Description</label>
                            <textarea 
                              value={activeSec.settings.aboutText || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { aboutText: e.target.value })}
                              rows={3}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs leading-normal"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Support Email</label>
                            <input 
                              type="text" 
                              value={activeSec.settings.email || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { email: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Warehouse Address</label>
                            <input 
                              type="text" 
                              value={activeSec.settings.address || ''} 
                              onChange={(e) => updateSectionSettings(activeSec.id, { address: e.target.value })}
                              className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
                <Palette className="w-8 h-8 text-gray-300 mb-2" />
                <p className="text-xs font-semibold text-gray-700">No Section Selected</p>
                <p className="text-[10px] mt-1 max-w-[180px]">Select a section on the left sidebar to edit individual content elements and parameters.</p>
              </div>
            )
          ) : (
            /* Theme Wide Global Styling Settings */
            <div className="space-y-4 text-xs">
              <h4 className="text-xs font-bold text-gray-900 font-mono uppercase border-b border-gray-100 pb-2">Global Styles</h4>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Preset / Niche</label>
                  <select 
                    value={theme.preset} 
                    onChange={(e) => onUpdateTheme({ ...theme, preset: e.target.value as any })}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs bg-white"
                  >
                    <option value="Fashion">Fashion & Fabrics</option>
                    <option value="Electronics">Electronics & Tech</option>
                    <option value="Furniture">Furniture & Decor</option>
                    <option value="Jewelry">Precious Jewelry</option>
                    <option value="Cosmetics">Cosmetics & Fragrance</option>
                    <option value="Books">Books & Stationary</option>
                    <option value="Grocery">Grocery & Mart</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Heading Typeface</label>
                  <select 
                    value={theme.fontDisplay} 
                    onChange={(e) => onUpdateTheme({ ...theme, fontDisplay: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs bg-white"
                  >
                    <option value="Playfair Display">Playfair Display (Serif/Luxury)</option>
                    <option value="Outfit">Outfit (Tech/Bold)</option>
                    <option value="Space Grotesk">Space Grotesk (Modern/Edgy)</option>
                    <option value="Inter">Inter Sans (Neutral/Minimal)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Primary Color (CTA Buttons)</label>
                  <div className="flex gap-2">
                    <input 
                      type="color" 
                      value={theme.colors.primary} 
                      onChange={(e) => onUpdateTheme({ ...theme, colors: { ...theme.colors, primary: e.target.value } })}
                      className="w-8 h-8 border border-gray-200 rounded cursor-pointer shrink-0"
                    />
                    <input 
                      type="text" 
                      value={theme.colors.primary} 
                      onChange={(e) => onUpdateTheme({ ...theme, colors: { ...theme.colors, primary: e.target.value } })}
                      className="w-full px-2 py-1 border border-gray-200 rounded text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Secondary Color (Footer / Header)</label>
                  <div className="flex gap-2">
                    <input 
                      type="color" 
                      value={theme.colors.secondary} 
                      onChange={(e) => onUpdateTheme({ ...theme, colors: { ...theme.colors, secondary: e.target.value } })}
                      className="w-8 h-8 border border-gray-200 rounded cursor-pointer shrink-0"
                    />
                    <input 
                      type="text" 
                      value={theme.colors.secondary} 
                      onChange={(e) => onUpdateTheme({ ...theme, colors: { ...theme.colors, secondary: e.target.value } })}
                      className="w-full px-2 py-1 border border-gray-200 rounded text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Overall Background</label>
                  <div className="flex gap-2">
                    <input 
                      type="color" 
                      value={theme.colors.background} 
                      onChange={(e) => onUpdateTheme({ ...theme, colors: { ...theme.colors, background: e.target.value } })}
                      className="w-8 h-8 border border-gray-200 rounded cursor-pointer shrink-0"
                    />
                    <input 
                      type="text" 
                      value={theme.colors.background} 
                      onChange={(e) => onUpdateTheme({ ...theme, colors: { ...theme.colors, background: e.target.value } })}
                      className="w-full px-2 py-1 border border-gray-200 rounded text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">Border Radius</label>
                  <select 
                    value={theme.borderRadius} 
                    onChange={(e) => onUpdateTheme({ ...theme, borderRadius: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-gray-200 rounded-lg text-xs bg-white"
                  >
                    <option value="0px">Sharp Squares (0px)</option>
                    <option value="4px">Slight Rounded (4px)</option>
                    <option value="8px">Standard Card (8px)</option>
                    <option value="16px">Extra Smooth (16px)</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
}
