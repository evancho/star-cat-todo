// 測試環境 polyfill：jsdom 的 HTMLDialogElement 有 open 屬性但實作缺 show/showModal/close。
// 僅供 Vitest（jsdom）使用；瀏覽器一律走原生實作，不載入本檔。
const proto = window.HTMLDialogElement?.prototype;

if (proto) {
  const p = proto as Partial<HTMLDialogElement>;
  if (!p.showModal) {
    proto.showModal = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
  }
  if (!p.show) {
    proto.show = function (this: HTMLDialogElement) {
      this.setAttribute("open", "");
    };
  }
  if (!p.close) {
    proto.close = function (this: HTMLDialogElement, returnValue?: string) {
      if (returnValue !== undefined) this.returnValue = returnValue;
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  }
}