import { useMemo, useState } from 'react'
import './App.css'

const SERVICES = [
  { id: 'chatgpt', label: 'ChatGPT', base: 'https://chatgpt.com/', param: 'q' },
  { id: 'claude', label: 'Claude', base: 'https://claude.ai/new', param: 'q' },
  { id: 'perplexity', label: 'Perplexity', base: 'https://www.perplexity.ai/search', param: 'q' },
  {
    id: 'google-ai-mode',
    label: 'Google AIモード',
    base: 'https://www.google.com/search',
    param: 'q',
    presetParams: { udm: '50' },
  },
  { id: 'felo', label: 'Felo AI', base: 'https://felo.ai/ja/search', param: 'q' },
  { id: 'custom', label: 'Custom' },
]

const buildUrl = ({ serviceId, prompt, customBase, customParam, extraParams }) => {
  const trimmedPrompt = prompt.trim()
  if (!trimmedPrompt) return ''

  const target = SERVICES.find((service) => service.id === serviceId)
  if (!target) return ''

  const base = serviceId === 'custom' ? customBase.trim() : target.base
  const param = serviceId === 'custom' ? (customParam.trim() || 'q') : target.param
  if (!base) return ''

  try {
    const url = new URL(base)
    if (param) url.searchParams.set(param, trimmedPrompt)

    const presetEntries = Object.entries(target.presetParams || {})
    presetEntries.forEach(([key, value]) => {
      url.searchParams.set(key, value)
    })

    const userExtras = (extraParams || []).filter((item) => item.key.trim() && item.value.trim())
    userExtras.forEach((item) => {
      url.searchParams.set(item.key.trim(), item.value.trim())
    })
    return url.toString()
  } catch (error) {
    return ''
  }
}

function App() {
  const [serviceId, setServiceId] = useState('chatgpt')
  const [prompt, setPrompt] = useState('')
  const [customBase, setCustomBase] = useState('')
  const [customParam, setCustomParam] = useState('q')
  const [copied, setCopied] = useState(false)
  const [extraParams, setExtraParams] = useState([{ key: '', value: '' }])

  const handleParamChange = (index, field, value) => {
    setExtraParams((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? { ...item, [field]: value } : item)),
    )
  }

  const handleAddParam = () => {
    setExtraParams((current) => [...current, { key: '', value: '' }])
  }

  const handleRemoveParam = (index) => {
    setExtraParams((current) => current.filter((_, itemIndex) => itemIndex !== index))
  }

  const generatedUrl = useMemo(
    () =>
      buildUrl({
        serviceId,
        prompt,
        customBase,
        customParam,
        extraParams,
      }),
    [serviceId, prompt, customBase, customParam, extraParams],
  )

  const handleCopy = async () => {
    if (!generatedUrl) return
    try {
      await navigator.clipboard.writeText(generatedUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch (error) {
      setCopied(false)
    }
  }

  const showCustomInputs = serviceId === 'custom'

  return (
    <div className="page">
      <header className="hero">
        <p className="eyebrow">AI URL Builder</p>
        <h1>Create shareable prompts</h1>
        <p className="lede">
          Choose your AI service, type a prompt, and get a ready-to-share URL that opens with the query prefilled.
        </p>
      </header>

      <main className="grid">
        <section className="panel">
          <div className="field">
            <label htmlFor="service">Service</label>
            <select
              id="service"
              value={serviceId}
              onChange={(event) => setServiceId(event.target.value)}
            >
              {SERVICES.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.label}
                </option>
              ))}
            </select>
            <p className="hint">URLはサービスごとに異なるクエリパラメータで組み立てます。</p>
          </div>

          {showCustomInputs && (
            <div className="stack">
              <div className="field">
                <label htmlFor="customBase">Base URL</label>
                <input
                  id="customBase"
                  type="url"
                  placeholder="https://example.com/search"
                  value={customBase}
                  onChange={(event) => setCustomBase(event.target.value)}
                />
                <p className="hint">プロトコルから入力してください。</p>
              </div>
              <div className="field">
                <label htmlFor="customParam">Query parameter</label>
                <input
                  id="customParam"
                  type="text"
                  value={customParam}
                  onChange={(event) => setCustomParam(event.target.value)}
                />
              </div>
            </div>
          )}

          <div className="field">
            <label htmlFor="prompt">Prompt</label>
            <textarea
              id="prompt"
              rows="4"
              placeholder="Teach me about Python"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
            />
          </div>

          <div className="field">
            <label>追加クエリパラメータ（任意）</label>
            <p className="hint">複数のパラメータが必要なサービスに対応するために設定できます。</p>
            <div className="params">
              {extraParams.map((item, index) => (
                <div key={`param-${index}`} className="param-row">
                  <input
                    type="text"
                    placeholder="key"
                    value={item.key}
                    onChange={(event) => handleParamChange(index, 'key', event.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="value"
                    value={item.value}
                    onChange={(event) => handleParamChange(index, 'value', event.target.value)}
                  />
                  <button
                    type="button"
                    className="ghost compact"
                    onClick={() => handleRemoveParam(index)}
                    disabled={extraParams.length === 1 && !item.key && !item.value}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="ghost" onClick={handleAddParam}>
              Add param
            </button>
          </div>
        </section>

        <section className="panel">
          <div className="result-header">
            <div>
              <p className="eyebrow">Generated URL</p>
              <p className="hint">URLにアクセスすると、選択したサービスでプロンプトを検索できます。</p>
            </div>
            <div className="actions">
              <button type="button" className="ghost" onClick={handleCopy} disabled={!generatedUrl}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <a className={`ghost ${!generatedUrl ? 'disabled' : ''}`} href={generatedUrl || '#'} target="_blank" rel="noreferrer">
                Open
              </a>
            </div>
          </div>
          <div className="url-box">
            {generatedUrl ? (
              <a href={generatedUrl} target="_blank" rel="noreferrer" className="url-text">
                {generatedUrl}
              </a>
            ) : (
              <p className="placeholder">プロンプトを入力するとURLを生成します。</p>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
