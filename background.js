import * as tf from "@tensorflow/tfjs";
import * as nsfwjs from "nsfwjs";
import { Log, GetBiggestPrediction } from "./Utils.js"
import { ShouldBlockDomain } from "./blockRoules.js";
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

async function getModel() {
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

// Listen for classification requests from content scripts
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "CLASSIFY_IMAGE") {
    console.log("Classifying image: ", request.imageUrl)
    // Because background scripts can't read page DOM image elements directly,
    // we handle image URLs or bitmap/base64 data sent from the content script.
    handleClassification(request.imageUrl).then(isUnsafe => {
      sendResponse({ isUnsafe });
    }).catch(err => {
      Log("Classification failure:" + err);
      sendResponse({ isUnsafe: true }); // Fail safe: don't block on error
    });

    return true; // Required in Firefox to keep sendResponse channel open for async code
  }
});

async function handleClassification(imageUrl) {
  // Create an offscreen image or fetch blob data to pass into model.classify()
  // Alternatively, pass base64/bitmap data transferred from content script.
  console.log("Fetching image: ", imageUrl);
  const response = await fetch(imageUrl);
  const blob = await response.blob();
  const bitmap = await createImageBitmap(blob);
  console.log("Done fetching image: ", imageUrl)

  // const predictions = await model.classify(bitmap);
  const predictions = await classifyWithFallback(bitmap);

  const most_likely = GetBiggestPrediction(predictions);
  if (most_likely.className != "Neutral" && most_likely.className != "Drawing") {
    Log(`Blocking image ${imageUrl} because ${most_likely.probability}% ${most_likely.className}.`)
    return true;
  }

  const top = most_likely;

  Log(`Prediction for ${imageUrl}:`, top.className, top.probability);

  return false;
}

async function classifyWithFallback(imgElement) {
  const model = await getModel();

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
