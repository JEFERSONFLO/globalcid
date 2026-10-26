// polyfills.ts
const applyPolyfills = () => {
  if (!("findLastIndex" in Array.prototype)) {
    Object.defineProperty(Array.prototype, "findLastIndex", {
      value: function (callback: any, thisArg?: any) {
        if (this == null) {
          throw new TypeError("Array.prototype.findLastIndex called on null or undefined");
        }
        if (typeof callback !== "function") {
          throw new TypeError(callback + " is not a function");
        }

        const arr = Object(this);
        for (let i = arr.length - 1; i >= 0; i--) {
          if (callback.call(thisArg, arr[i], i, arr)) {
            return i;
          }
        }
        return -1;
      },
      writable: true,
      configurable: true,
    });
  }
};

applyPolyfills();

export default applyPolyfills;
