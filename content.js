import { ShouldBlockImage, ShouldBlockText, IsInWhiteList } from "./blockRoules.js";
import { Log, GetImageHash } from "./Utils.js";
import { lang_detector } from "./Utils.js";

const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {

        if (mutation.type === "childList") {
            for (const node of mutation.addedNodes) {
                if (node instanceof HTMLImageElement) {
                    processImage(node);
                    // inspectNode(node);
                }

                if (node instanceof Element) {
                    node.querySelectorAll("img").forEach(processImage);
                    // inspectNode(node);
                }
            }
        }

        if (mutation.type === "attributes") {
            if (mutation.target instanceof HTMLImageElement) {
                // inspectNode(node);
                processImage(mutation.target);
            } else if (mutation.target instanceof Element) {
                // Log("Changed attribute on element")
                // inspectNode(node);
            }
        }
    }
});

observer.observe(document.documentElement, {
    childList: true,
    subtree: true,

    // THIS IS IMPORTANT
    attributes: true,

    attributeFilter: [
        "src",
        "srcset",
        "data-src",
        "data-srcset"
    ]
});

function hideImage(img) {
    img.removeAttribute("data-my-filter-safe");
}

function showImage(img) {
    img.setAttribute("data-my-filter-safe", "");
}

const processedImages = new Map();
const imagedBeingProcessed = new Set();

function processImage(img) {
    if (!(img instanceof HTMLImageElement)) {
        return;
    }

    const url = img.src;
    // const url = img.currentSrc || img.src;
  //
    const normalizedHostname = window.location.hostname.toLowerCase();
    const normalizedImgHostname = new URL(url).hostname.toLowerCase();

    if (IsInWhiteList(normalizedHostname) || IsInWhiteList(normalizedImgHostname)) {
      showImage(img);
      return;
    }

    hideImage(img);

    // This image has not been approved yet

    const imgHash = GetImageHash(img);

    if (imagedBeingProcessed.has(imgHash)) {
      // console.log("Image ", url, " is already currently processed");
      return;
    }


    if (processedImages.has(imgHash)) {
        const blocked = processedImages.get(imgHash);
        console.log("Image ", url, " blocked = ", blocked);

        if (blocked) {
            hideImage(img);
        } else {
            showImage(img);
        }

        console.log("Already processed image: ", url);
        return;
    }

    // processedImages.add(imgHash);
    imagedBeingProcessed.add(imgHash);

    ShouldBlockImage(img, url)
      .then((block) => {
        if (GetImageHash(img) === imgHash) {
          processedImages.set(imgHash, block);

          if (!block) {
            // Log(`Image ${img.src} is safe.`)
            showImage(img)
          } else {
            Log(`Image ${url} is not safe.`)
            hideImage(img)
          }
        } else {
          console.log("Image ", url, "has changed!!!! not changing blocking");
          if (!imagedBeingProcessed.has(GetImageHash(img))) {
            processImage(img)
          }
        }

      })
      .catch((error) => {
        Log(`Cant process image ${url} because ${error}`)
      });
}

async function scanPageForImgs() {
    document
        .querySelectorAll("img")
        .forEach(processImage);
}

scanPageForImgs();

const MAX_NUMBER_UNSAFE_TEXT = 2;
const AVG_MIN_PRECENT_UNSAFE_TEXT = 0.8;
let num_unsafe_text = 0;
let unsafe_text_sum_score = 0;
let redirecting = false;

function FoundBlockedText(model_answer) {
    num_unsafe_text += 1;
    unsafe_text_sum_score += model_answer.score;
    if (
      num_unsafe_text >= MAX_NUMBER_UNSAFE_TEXT &&
      unsafe_text_sum_score / num_unsafe_text > AVG_MIN_PRECENT_UNSAFE_TEXT &&
      !redirecting
    ) {
      redirecting = true;
      console.log("Blocking webpage because found unsafe text.")
      // alert("Blocking webpage because found unsafe text.");
      window.location.replace("https://altl.io");
    }
}

const BLOCK_TAGS = [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p",
    "li",
    "td", "th",
    "blockquote", "figcaption",
    "summary", "option", "legend",
    "dt", "dd", "caption",
    "div", "article"
];

const BLOCK_SELECTOR = BLOCK_TAGS.join(",");

// Elements whose text should never be classified.
const EXCLUDED_SELECTOR = [
    "script", "style", "noscript", "template",
    "svg", "canvas", "iframe",
    "input", "textarea", "select",
    "[hidden]", "[aria-hidden='true']"
].join(",");


// Prevent duplicate or concurrent classification.
const processingContainers = new WeakSet();
const dirtyContainers = new WeakSet();
const previousContainerText = new WeakMap();

// ==========================================
// 2. Split text into sentences
// ==========================================

function SplitIntoSentences(text) {
    if (!text.trim()) return [];

    const language = lang_detector.detect(text).language;

    const segmenter = new Intl.Segmenter(language, {
        granularity: "sentence"
    });

    return [...segmenter.segment(text)]
        .map(item => item.segment.trim())
        .filter(Boolean);
}


// ==========================================
// 3. Check whether an element is usable
// ==========================================

function IsVisibleTextElement(element) {
    if (!(element instanceof Element)) return false;

    if (element.closest(EXCLUDED_SELECTOR)) {
        return false;
    }

    const style = window.getComputedStyle(element);

    if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        style.visibility === "collapse"
    ) {
        return false;
    }

    return true;
}


// ==========================================
// 4. Extract text belonging to one block
// ==========================================

function GetBlockText(container) {

    const walker = document.createTreeWalker(
        container,
        NodeFilter.SHOW_TEXT,
        {
            acceptNode(node) {
                const text = node.textContent;

                if (!text.trim()) {
                    return NodeFilter.FILTER_REJECT;
                }

                const parent = node.parentElement;

                if (!parent || parent.closest(EXCLUDED_SELECTOR)) {
                    return NodeFilter.FILTER_REJECT;
                }

                // Only collect text whose nearest block is this container.
                // This prevents parent/child block duplication.
                const nearestBlock = parent.closest(BLOCK_SELECTOR);

                if (nearestBlock !== container) {
                    return NodeFilter.FILTER_REJECT;
                }

                return NodeFilter.FILTER_ACCEPT;
            }
        }
    );

    const parts = [];
    let node;

    while ((node = walker.nextNode())) {
        parts.push(node.textContent);
    }

    return parts.join(" ").replace(/\s+/g, " ").trim();
}


// ==========================================
// 5. Get all sentence records for a block
// ==========================================

function GetBlockSentences(container) {

    const text = GetBlockText(container);

    if (!text) return [];

    const sentences = SplitIntoSentences(text);

    return sentences.map((sentence, index) => ({
        container,
        text: sentence,
        index,
        total: sentences.length
    }));
}


// ==========================================
// 6. Get previous and next sentence
// ==========================================

function GetContextualText(sentences, index) {

    const previous = sentences[index - 1]?.text || "";
    const current = sentences[index].text;
    const next = sentences[index + 1]?.text || "";

    return {
        previous,
        current,
        next,
        combined: [
            previous,
            current,
            next
        ].filter(Boolean).join(" ")
    };
}


// ==========================================
// 7. Classify a block
// ==========================================

async function ClassifyBlock(container) {

    if (!IsVisibleTextElement(container)) return;

    const blockText = GetBlockText(container);

    if (!blockText) return;

    // Avoid classifying unchanged content repeatedly.
    if (previousContainerText.get(container) === blockText) {
        return;
    }

    previousContainerText.set(container, blockText);

    const sentences = GetBlockSentences(container);

    for (let i = 0; i < sentences.length; i++) {

        const sentence = sentences[i].text;

        try {

            const isUnsafe = await ShouldBlockText(sentence);
            if (isUnsafe.result == "SAFE" || isUnsafe.result == "PROBABLY_SAFE") {
              continue;
            }

            console.log("Potentially unsafe sentence:", sentence);

            // Add neighboring sentence context.
            const context = GetContextualText(sentences, i);

            if (context.combined === sentence) {
                // No additional context is available.
                FoundBlockedText(isUnsafe.model_answer);
                return;
            }

            // Classify the combined text.
            console.log("Rechecking with context:", context.combined);

            const isContextuallyUnsafe = await ShouldBlockText(
                context.combined
            );

            if (isContextuallyUnsafe.result == "UNSAFE") {

                console.warn(
                    "Contextually confirmed unsafe content:",
                    context.combined
                );

                // Stage 5: Block the page.
                FoundBlockedText(isContextuallyUnsafe.model_answer);
                return;
            }

            console.log(
                "Contextual classification is SAFE:",
                context.combined
            );

        } catch (error) {
            console.error("Classification failed:", error);
        }
    }
}


// ==========================================
// 8. Handle mutations and repeated scans
// ==========================================

async function ScanContainer(container) {

    if (!(container instanceof Element)) return;
    if (!container.matches(BLOCK_SELECTOR)) return;

    if (processingContainers.has(container)) {
        dirtyContainers.add(container);
        return;
    }

    processingContainers.add(container);

    try {

        do {
            dirtyContainers.delete(container);

            await ClassifyBlock(container);

        } while (dirtyContainers.has(container));

    } finally {
        processingContainers.delete(container);
    }
}


// ==========================================
// 9. Initial scan
// ==========================================

function ScanPage() {

    document.querySelectorAll(BLOCK_SELECTOR).forEach(
        container => ScanContainer(container)
    );

}


// ==========================================
// 10. MutationObserver
// ==========================================

function FindNearestBlock(element) {

    if (!(element instanceof Element)) return null;

    return element.closest(BLOCK_SELECTOR);
}


const observer2 = new MutationObserver(mutations => {

    const containersToScan = new Set();

    for (const mutation of mutations) {

        if (mutation.type === "characterData") {

            const container = FindNearestBlock(
                mutation.target.parentElement
            );

            if (container) {
                containersToScan.add(container);
            }

        } else if (mutation.type === "childList") {

            // Text changed inside an existing block.
            const parentContainer = FindNearestBlock(
                mutation.target
            );

            if (parentContainer) {
                containersToScan.add(parentContainer);
            }

            for (const node of mutation.addedNodes) {

                if (!(node instanceof Element)) continue;

                // The added element may itself be a content block.
                if (node.matches(BLOCK_SELECTOR)) {
                    containersToScan.add(node);
                }

                // Find content blocks inside the added element.
                node.querySelectorAll(BLOCK_SELECTOR).forEach(
                    container => containersToScan.add(container)
                );
            }
        }
    }

    containersToScan.forEach(
        container => ScanContainer(container)
    );

});


// Start observing before the initial scan.
observer2.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true
});

ScanPage();
