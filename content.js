import { ShouldBlockImage, ShouldBlockText, IsInWhiteList } from "./blockRoules.js";
import { Log, GetImageHash } from "./Utils.js";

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
let num_unsafe_text = 0;
let redirecting = false;

function ScanText(text) {
    ShouldBlockText(text).then((answer) => {
      if (answer == true) {
        num_unsafe_text += 1;
        if (num_unsafe_text >= MAX_NUMBER_UNSAFE_TEXT && !redirecting) {
          redirecting = true;
          console.log("Blocking webpage because found unsafe text.")
          // alert("Blocking webpage because found unsafe text.");
          window.location.replace("https://altl.io");
        }
      }
    }).catch((error) => {
      console.error("Cannot classify text because:", error);
    });
}

const TEXT_TAGS = [
    "h1", "h2", "h3", "h4", "h5", "h6",
    "p", "span", "label",
    "a", "button",
    "li", "td", "th",
    "blockquote", "figcaption",
    "strong", "b", "em", "i",
    "title", "summary",
    "option", "legend",
    "dt", "dd", "caption",
    "div", "article"
];

const TEXT_SELECTOR = TEXT_TAGS.join(",");

function ScanElement(element) {
    if (!(element instanceof Element)) return;
    if (!element.matches(TEXT_SELECTOR)) return;

    // Get only direct text nodes, excluding child elements
    const text = [...element.childNodes]
        .filter(node => node.nodeType === Node.TEXT_NODE)
        .map(node => node.textContent)
        .join(" ")
        .trim();

    if (!text) return;

    ScanText(text);
}

async function scanPageForText() {
    document.querySelectorAll(TEXT_SELECTOR).forEach(ScanElement);
}

// Initial scan
scanPageForText();

// Observe changes
const observer2 = new MutationObserver(mutations => {
    for (const mutation of mutations) {

        if (mutation.type === "childList") {
            for (const node of mutation.addedNodes) {
                if (node instanceof Element) {
                    ScanElement(node);
                    node.querySelectorAll(TEXT_SELECTOR)
                        .forEach(ScanElement);
                }

                // Scan text added directly to an existing element
                if (node.nodeType === Node.TEXT_NODE) {
                    ScanElement(mutation.target);
                }
            }
        }

        if (mutation.type === "characterData") {
            ScanElement(mutation.target.parentElement);
        }
    }
});

observer2.observe(document.documentElement, {
    childList: true,
    subtree: true,
    characterData: true
});
