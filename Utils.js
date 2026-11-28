import { md5 } from 'js-md5';
import { eld } from 'eld/large' // use .mjs extension for version <18

export function Log(text, ...args) {
  console.log(`FilteryLog:${text}`, ...args)
}

export function GetBiggestPrediction(predictions) {
  let biggest = predictions[0];

  for (let i = 1; i < predictions.length; i++) {
    if (predictions[i].probability > biggest.probability) {
      biggest = predictions[i];
    }
  }

  return biggest;
}

export function waitForImage(img) {
    return new Promise((resolve, reject) => {

        if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
        }

        img.addEventListener("load", resolve, {
            once: true
        });

        img.addEventListener("error", reject, {
            once: true
        });
    });
}

export function GetImageHash(img) {
  return md5(img.id + img.src + img.currentSrc);
}

export function GetUrlParameters(url) {
  const parsedUrl = url instanceof URL ? url : new URL(url);
  const params = {};

  parsedUrl.searchParams.forEach((value, key) => {
    if (!Object.hasOwn(params, key)) {
      params[key] = [];
    }

    params[key].push(value);
  });

  return params;
}

export const lang_detector = eld.newInstance()

