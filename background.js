import * as tf from "@tensorflow/tfjs";
import * as nsfwjs from "nsfwjs";
import { Log, GetBiggestPrediction } from "./Utils.js"
import { ShouldBlockDomain } from "./blockRoules.js";
import { pipeline, env } from "@huggingface/transformers";

// background.js (Built-in Extension)

browser.webRequest.onBeforeRequest.addListener(
  (details) => {
    const url = new URL(details.url);
    if (ShouldBlockDomain(url)) {
      Log("Blocking domain")
      // Cancel the request entirely
      return { redirectUrl: "https://altl.io" };
    }
  },
  { urls: ["<all_urls>"] },
  ["blocking"]
);

let _nsfwjs_model = null;
let _loadPromise = null;

async function getNsfwModel() {
  if (_nsfwjs_model) return _nsfwjs_model;
  if (_loadPromise) return _loadPromise;

  // Force CPU backend to avoid WebGL fragment shader compilation crashes on mobile
  // await tf.setBackend('cpu');
  // await tf.ready();

  _loadPromise = (async () => {
    Log("Background: Loading NSFWJS model...");
    // Load from CDN or your packaged asset URL
    _nsfwjs_model = await nsfwjs.load();
    Log("Background: Model loaded successfully!");
    return _nsfwjs_model;
  })();

  return _loadPromise;
}

async function handleImgClassification(imageUrl) {
  // Create an offscreen image or fetch blob data to pass into model.classify()
  // Alternatively, pass base64/bitmap data transferred from content script.
  const response = await fetch(imageUrl);
  const blob = await response.blob();
  const bitmap = await createImageBitmap(blob);

  // const predictions = await model.classify(bitmap);
  const predictions = await classifyImgWithFallback(bitmap);

  const most_likely = GetBiggestPrediction(predictions);
  if (most_likely.className != "Neutral" && most_likely.className != "Drawing") {
    Log(`Blocking image ${imageUrl} because ${most_likely.probability}% ${most_likely.className}.`)
    return true;
  }

  const top = most_likely;

  // Log(`Prediction for ${imageUrl}:`, top.className, top.probability);

  return false;
}

async function classifyImgWithFallback(imgElement) {
  const model = await getNsfwModel();

  try {
    // Attempt 1: Fast path using WebGL GPU backend
    return await model.classify(imgElement);
  } catch (err) {
    // Check if the error is related to WebGL shaders or context failure
    if (err.message && (err.message.includes("shader") || err.message.includes("WebGL") || err.message.includes("texture"))) {
      Log("WebGL fragment shader failed. Switching to CPU backend for this classification...", err);

      try {
        // Switch backend dynamically to CPU
        await tf.setBackend('cpu');
        await tf.ready();

        // Attempt 2: Slow path fallback using CPU
        const result = await model.classify(imgElement);

        // Optional: Switch back to webgl for subsequent images if desired,
        await tf.setBackend('webgl');
        await tf.ready();
        // or leave it on CPU if the device drivers are unstable.
        return result;
      } catch (cpuErr) {
        Log("CPU fallback classification also failed:", cpuErr);
        return null;
      }
    } else {
      // Throw other non-shader errors upward
      throw err;
    }
  }
}

env.backends.onnx.wasm.wasmPaths = browser.runtime.getURL('wasm/');
env.backends.onnx.wasm.numThreads = 1;
// env.backends.onnx.wasm.proxy = false;

env.useBrowserCache = false;

env.allowLocalModels = true;
env.allowRemoteModels = false;
// More detailed logging
env.logLevel = 10;

env.localModelPath = browser.runtime.getURL("models/");

// For now, let ONNX Runtime use its default WASM resolution.
console.log("Model directory:", env.localModelPath);

let distil_bert_classifier = null;
let distilbert_classifier_load_promise = null

export async function LoadModelDistilBert() {
    if (distil_bert_classifier) return distil_bert_classifier;

    if (distilbert_classifier_load_promise) {
      return distilbert_classifier_load_promise;
    }

    distilbert_classifier_load_promise = (async () => {
      try {
          console.log("Starting model loading...");

          const modelUrl = browser.runtime.getURL('models/distilbert_nsfw_model_v3');

          distil_bert_classifier = await pipeline(
              "text-classification",
              modelUrl,
              {
                  device: "wasm",
                  dtype: "q8",
                  local_files_only: true,
                  progress_callback: (p) => {
                      // console.log("Model loading progress:", progress);
                      // console.log("[Model Progress]", progress.status, progress.file || "");
                      if (p.status === 'progress' && p.progress) {
                          // console.log(`[Model Progress] ${p.file}: ${p.progress.toFixed(1)}%`);
                      } else if (p.status === 'done' || p.status === 'ready') {
                          // console.log(`[Model Progress] ${p.status} ${p.file || ''}`);
                      }
                  }
              }
          );

          console.log("Model loaded successfully!");

          return distil_bert_classifier;

      } catch (error) {
          console.error("Model loading failed:", error);
          console.error("Error details:", error.stack);
          distil_bert_classifier = null;
          throw error;
      }
    })();

    return distilbert_classifier_load_promise;
}

export async function ClassifyTextEnglish(text) {
    const model = await LoadModelDistilBert();
    console.log("Checking if text is safe:", text);
    return await model(text);
}

let dictabert_classifier = null;
let dictabert_classifier_load_promise = null

export async function LoadModelDictabert() {
    if (dictabert_classifier) return dictabert_classifier;

    if (dictabert_classifier_load_promise) {
      return dictabert_classifier_load_promise;
    }

    dictabert_classifier_load_promise = (async () => {
      try {
          console.log("Starting dictabert loading...");

          const modelUrl = browser.runtime.getURL('models/tinydictabert_nsfw_model_v1');

          dictabert_classifier = await pipeline(
              "text-classification",
              modelUrl,
              {
                  device: "wasm",
                  dtype: "q8",
                  local_files_only: true,
                  progress_callback: (p) => {
                      // console.log("Model loading progress:", progress);
                      // console.log("[Model Progress]", progress.status, progress.file || "");
                      if (p.status === 'progress' && p.progress) {
                          // console.log(`[Model Progress] ${p.file}: ${p.progress.toFixed(1)}%`);
                      } else if (p.status === 'done' || p.status === 'ready') {
                          // console.log(`[Model Progress] ${p.status} ${p.file || ''}`);
                      }
                  }
              }
          );

          console.log("Dictabert loaded successfully!");

          return dictabert_classifier;

      } catch (error) {
          console.error("Model loading failed:", error);
          console.error("Error details:", error.stack);
          dictabert_classifier = null;
          throw error;
      }
    })();

    return dictabert_classifier_load_promise;
}

export async function ClassifyTextHebrew(text) {
    const model = await LoadModelDictabert();
    console.log("Checking if text is safe:", text);
    return await model(text);
}

getNsfwModel();
LoadModelDistilBert();
LoadModelDictabert();

// Listen for classification requests from content scripts
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "CLASSIFY_IMAGE") {
    handleImgClassification(request.imageUrl).then(isUnsafe => {
      sendResponse({ isUnsafe });
    }).catch(err => {
      Log("Image classification failure:" + err);
      sendResponse({ isUnsafe: true }); // Fail safe: don't block on error
    });

    return true; // Required in Firefox to keep sendResponse channel open for async code

  } else if (request.action == "CLASSIFY_TEXT_ENGLISH") {
    ClassifyTextEnglish(request.text).then(isUnsafe => {
      sendResponse(isUnsafe[0]);
    }).catch(err => {
      Log("Text classification failure:" + err);
      sendResponse({ Fail:true }); // Fail safe: don't block on error
    });

    return true;
  } else if (request.action == "CLASSIFY_TEXT_HEBREW") {
    console.log("trying to classify text ", request.text, " in hebrew.")
    ClassifyTextHebrew(request.text).then(isUnsafe => {
      sendResponse(isUnsafe[0]);
    }).catch(err => {
      Log("Hebrew Text classification failure:" + err);
      sendResponse({ Fail:true }); // Fail safe: don't block on error
    });

    return true;
  }

});
