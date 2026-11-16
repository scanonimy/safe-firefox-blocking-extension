import { ShouldBlockImage, IsInWhiteList } from "./blockRoules.js";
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

const HIDDEN_ATTRIBUTE = "data-my-filter-hidden";

function hideImage(img) {
    // if (img.hasAttribute(HIDDEN_ATTRIBUTE)) {
        // return;
    // }

    // img.setAttribute(HIDDEN_ATTRIBUTE, "");
    // img.style.display = "none;";

    // Log("Hiding image ", img.src)
    img.removeAttribute("data-my-filter-safe");

    // img.dataset.nsfwBlocked = "true";
}

function showImage(img) {
    // img.removeAttribute(HIDDEN_ATTRIBUTE);

    // console.trace("Showing image stack trace ", img.src);
    // Log("Showing image ", img.src)
    img.setAttribute("data-my-filter-safe", "");
    // delete img.dataset.nsfwBlocked;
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

function scanPage() {
    document
        .querySelectorAll("img")
        .forEach(processImage);
}

scanPage();


