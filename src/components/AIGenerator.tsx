import React, { useState } from 'react';
import { Sparkles, Copy, Check, MessageSquare, Megaphone, ArrowRight, Lightbulb, AlertTriangle } from 'lucide-react';

export default function AIGenerator() {
  const [activeTab, setActiveTab] = useState<'desc' | 'ads'>('desc');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigError, setIsConfigError] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Description Form State
  const [descForm, setDescForm] = useState({
    title: 'Crimson Embroidered Kurti Suit',
    category: 'Kurtas',
    brand: 'Khaadi Fashions',
    keywords: 'Pure lawn cotton, golden tilla work, matching chiffon dupatta, comfortable for summer, cash on delivery'
  });
  const [descResult, setDescResult] = useState<string>('');

  // Ad Copy Form State
  const [adForm, setAdForm] = useState({
    title: 'Aura Wireless Earbuds Max v2',
    price: '3499',
    audience: 'Lahore & Karachi office workers, gamers, students',
    platform: 'Facebook'
  });
  const [adResult, setAdResult] = useState<string>('');

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const generateDescription = async () => {
    setLoading(true);
    setError(null);
    setIsConfigError(false);
    try {
      const res = await fetch('/api/generate-desc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(descForm)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server error occurred');
      }
      setDescResult(data.text);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to the backend server.');
      if (err.message?.includes('GEMINI_API_KEY')) {
        setIsConfigError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  const generateAd = async () => {
    setLoading(true);
    setError(null);
    setIsConfigError(false);
    try {
      const res = await fetch('/api/generate-ad', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(adForm)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server error occurred');
      }
      setAdResult(data.text);
    } catch (err: any) {
      setError(err.message || 'Failed to connect to the backend server.');
      if (err.message?.includes('GEMINI_API_KEY')) {
        setIsConfigError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-xs" id="ai-assistant-root">
      {/* Header */}
      <div className="p-6 border-b border-gray-100 bg-linear-to-r from-indigo-50/20 to-slate-50/10">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg text-white">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 font-sans tracking-tight">BuyPak AI Copywriting Suite</h2>
            <p className="text-xs text-gray-500 font-mono mt-0.5">Powered by Google Gemini 2.5 Flash</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-100 p-2 gap-1 bg-gray-50/50">
        <button
          id="tab-btn-desc"
          onClick={() => { setActiveTab('desc'); setError(null); }}
          className={`flex-1 py-2.5 px-4 rounded-lg font-sans text-sm font-medium transition-all flex items-center justify-center gap-2 ${
            activeTab === 'desc' 
              ? 'bg-white text-gray-900 shadow-xs border border-gray-200/50 font-semibold' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          AI Product Description Generator
        </button>
        <button
          id="tab-btn-ads"
          onClick={() => { setActiveTab('ads'); setError(null); }}
          className={`flex-1 py-2.5 px-4 rounded-lg font-sans text-sm font-medium transition-all flex items-center justify-center gap-2 ${
            activeTab === 'ads' 
              ? 'bg-white text-gray-900 shadow-xs border border-gray-200/50 font-semibold' 
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Megaphone className="w-4 h-4" />
          AI Social Ad Copy Creator
        </button>
      </div>

      {/* API Key Warning Alert */}
      {error && (
        <div className="mx-6 mt-6 p-4 bg-red-50 border border-red-100 rounded-lg text-sm text-red-800 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-red-950">AI Generation Failed:</span> {error}
            {isConfigError && (
              <p className="mt-1 text-xs text-red-700 font-sans leading-relaxed">
                Please add your <strong>GEMINI_API_KEY</strong> to the <strong>Secrets Panel</strong> in Google AI Studio to unlock live server-side generations.
              </p>
            )}
          </div>
        </div>
      )}

      {/* Content */}
      <div className="p-6">
        {activeTab === 'desc' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Inputs Panel */}
            <div className="lg:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 font-sans uppercase tracking-wider mb-1.5">Product Title</label>
                <input
                  type="text"
                  value={descForm.title}
                  onChange={(e) => setDescForm({ ...descForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500"
                  placeholder="e.g. Traditional Embro Embroidered Shalwar Kameez"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 font-sans uppercase tracking-wider mb-1.5">Category</label>
                  <input
                    type="text"
                    value={descForm.category}
                    onChange={(e) => setDescForm({ ...descForm, category: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500"
                    placeholder="e.g. Clothes, Electronics"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 font-sans uppercase tracking-wider mb-1.5">Brand Name</label>
                  <input
                    type="text"
                    value={descForm.brand}
                    onChange={(e) => setDescForm({ ...descForm, brand: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500"
                    placeholder="e.g. Khaadi"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 font-sans uppercase tracking-wider mb-1.5">Keywords & USPs (Comma Separated)</label>
                <textarea
                  value={descForm.keywords}
                  onChange={(e) => setDescForm({ ...descForm, keywords: e.target.value })}
                  rows={4}
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500 font-sans leading-relaxed"
                  placeholder="e.g. Free Cash On Delivery, 100% Cotton, Breathable, Eid Special"
                />
              </div>

              <button
                onClick={generateDescription}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-sans font-medium text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Write Description with AI
                  </>
                )}
              </button>

              <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-lg flex items-start gap-2.5">
                <Lightbulb className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                <p className="text-xs text-indigo-800 font-sans leading-relaxed">
                  <strong>Pro Tip:</strong> BuyPak AI knows Pakistani consumer psychology! It automatically infuses local Trust Builders like Cash on Delivery (COD) and 7-day hassle-free replacements to maximize checkout rates.
                </p>
              </div>
            </div>

            {/* Preview Output Panel */}
            <div className="lg:col-span-7 flex flex-col border border-gray-200 rounded-xl overflow-hidden bg-gray-50/50">
              <div className="px-4 py-3 bg-white border-b border-gray-100 flex justify-between items-center">
                <span className="text-xs font-semibold text-gray-600 font-sans uppercase">Generated Copywriting</span>
                {descResult && (
                  <button
                    onClick={() => handleCopy(descResult)}
                    className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-gray-900 transition-all flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Content'}
                  </button>
                )}
              </div>

              <div className="p-6 flex-1 overflow-y-auto max-h-[360px] bg-white font-sans text-sm text-gray-700 leading-relaxed space-y-3">
                {descResult ? (
                  <div className="whitespace-pre-wrap select-all prose max-w-none text-xs leading-relaxed font-sans">{descResult}</div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center py-12 text-gray-400">
                    <Sparkles className="w-8 h-8 text-gray-300 mb-2.5" />
                    <p className="text-sm font-medium">Your customized AI copy will appear here</p>
                    <p className="text-xs mt-1">Configure the parameters on the left and hit write.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 font-sans uppercase tracking-wider mb-1.5">Product Campaign Title</label>
                <input
                  type="text"
                  value={adForm.title}
                  onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500"
                  placeholder="e.g. Aura Noise Cancelling Earbuds"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 font-sans uppercase tracking-wider mb-1.5">Price (Rs.)</label>
                  <input
                    type="number"
                    value={adForm.price}
                    onChange={(e) => setAdForm({ ...adForm, price: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500"
                    placeholder="3499"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 font-sans uppercase tracking-wider mb-1.5">Platform Target</label>
                  <select
                    value={adForm.platform}
                    onChange={(e) => setAdForm({ ...adForm, platform: e.target.value })}
                    className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500 bg-white"
                  >
                    <option value="Facebook">Facebook / Instagram</option>
                    <option value="TikTok">TikTok Short Copy</option>
                    <option value="Google">Google Search Ad Words</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 font-sans uppercase tracking-wider mb-1.5">Target Audience Demographics</label>
                <input
                  type="text"
                  value={adForm.audience}
                  onChange={(e) => setAdForm({ ...adForm, audience: e.target.value })}
                  className="w-full px-3.5 py-2 border border-gray-200 rounded-lg text-sm focus:outline-hidden focus:border-indigo-500"
                  placeholder="e.g. Young students, audiophiles in Lahore, Rawalpindi"
                />
              </div>

              <button
                onClick={generateAd}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-sans font-medium text-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Megaphone className="w-4 h-4" />
                    Create Ad Copy with AI
                  </>
                )}
              </button>

              <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-lg">
                <h4 className="text-xs font-bold text-blue-900 font-sans uppercase tracking-wide flex items-center gap-1 mb-1">
                  Pixel Automation Active
                </h4>
                <p className="text-[11px] text-blue-800 font-sans leading-relaxed">
                  BuyPak auto-embeds Meta & TikTok Pixel SDKs. During this campaign, checkout events like <strong>PageView</strong>, <strong>AddToCart</strong>, and <strong>Purchase</strong> are logged instantly from your visually designed storefront back to your ads dashboard.
                </p>
              </div>
            </div>

            {/* Output Panel */}
            <div className="lg:col-span-7 flex flex-col border border-gray-200 rounded-xl overflow-hidden bg-gray-50/50">
              <div className="px-4 py-3 bg-white border-b border-gray-100 flex justify-between items-center">
                <span className="text-xs font-semibold text-gray-600 font-sans uppercase">{adForm.platform} Campaign Layout</span>
                {adResult && (
                  <button
                    onClick={() => handleCopy(adResult)}
                    className="p-1.5 hover:bg-gray-100 rounded text-gray-500 hover:text-gray-900 transition-all flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? 'Copied' : 'Copy Content'}
                  </button>
                )}
              </div>

              <div className="p-6 flex-1 overflow-y-auto max-h-[360px] bg-white font-sans text-sm text-gray-700 leading-relaxed space-y-3">
                {adResult ? (
                  <div className="whitespace-pre-wrap select-all prose max-w-none text-xs leading-relaxed font-sans">{adResult}</div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center py-12 text-gray-400">
                    <Megaphone className="w-8 h-8 text-gray-300 mb-2.5" />
                    <p className="text-sm font-medium">Your optimized ad copy campaign will appear here</p>
                    <p className="text-xs mt-1">Fill the demographics & parameters, and write.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
