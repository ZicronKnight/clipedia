// Whisper fuera del hilo principal. OrtRun() es síncrono: aunque se awaited,
// bloquea la pestaña y Chrome muestra "la página no responde". Acá corre aislado.
import * as T from '/transformers.min.js';

const lib = (T && T.pipeline) ? T : (self.transformers || null);
let pipe = null;
let pipeId = null;

const post = (m) => self.postMessage(m);

async function ensurePipeline(hf, jobId) {
  if (pipe && pipeId === hf) return pipe;
  if (pipe) {
    try { if (typeof pipe.dispose === 'function') await pipe.dispose(); } catch (e) {}
    pipe = null; pipeId = null;
  }
  if (lib.env) {
    lib.env.allowLocalModels = false;
    const w = lib.env.backends && lib.env.backends.onnx && lib.env.backends.onnx.wasm;
    if (w) {
      // Un solo hilo: el multi-hilo WASM exige COOP/COEP y rompería el worker.
      w.numThreads = 1;
      w.proxy = false;
      if ('simd' in w) w.simd = true;
    }
  }
  pipe = await lib.pipeline('automatic-speech-recognition', hf, {
    quantized: true,
    dtype: 'q8',
    progress_callback: (p) => {
      if (!p) return;
      if (p.status === 'progress' && p.total) post({ type: 'model', jobId, pct: Math.round(((p.loaded || 0) / p.total) * 100) });
      if (p.status === 'done' || p.status === 'ready') post({ type: 'model', jobId, pct: 100 });
    },
  });
  pipeId = hf;
  return pipe;
}

self.onmessage = async (e) => {
  const d = e.data || {};
  if (d.type === 'ping') { post({ type: 'pong', ok: !!lib }); return; }
  if (d.type !== 'transcribe') return;
  const jobId = d.jobId;
  try {
    if (!lib) throw new Error('transformers.js no disponible dentro del worker');
    const p = await ensurePipeline(d.hf, jobId);
    const audio = d.audio instanceof Float32Array ? d.audio : new Float32Array(d.audio);
    const out = await p(audio, {
      return_timestamps: 'word',
      num_beams: 1,
      do_sample: false,
      chunk_length_s: 15,
      stride_length_s: 3,
      max_new_tokens: 224,
      task: 'transcribe',
      ...(d.language ? { language: d.language } : {}),
    });
    post({ type: 'done', jobId, chunks: (out && out.chunks) || [] });
  } catch (err) {
    post({ type: 'error', jobId, message: String((err && err.message) || err || 'error') });
  }
};

post({ type: 'boot', ok: !!lib });
