(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const account = byId("accountForm");
  if (account) {
    const password = byId("loginPassword");
    const confirmation = byId("confirmPassword");
    const message = byId("formError");
    function warn(field, text) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", "formError");
      message.textContent = text;
      message.hidden = false;
      field.focus();
    }
    account.addEventListener("input", () => {
      message.hidden = true;
      account.querySelectorAll('[aria-invalid="true"]').forEach(field => {
        field.removeAttribute("aria-invalid");
        field.removeAttribute("aria-describedby");
      });
    });
    const submit = account.querySelector("button[type=submit]");
    account.addEventListener("submit", event => {
      if (confirmation && ([...password.value].length < 8 || !password.value.trim() ||
          new TextEncoder().encode(password.value).length > 72)) {
        event.preventDefault();
        warn(password, "密码至少 8 个字符，最多 72 字节，不能全是空格。");
      } else if (confirmation && password.value !== confirmation.value) {
        event.preventDefault();
        warn(confirmation, "两次输入的密码不一致。");
      } else {
        submit.disabled = true;
      }
    });
    window.addEventListener("pageshow", () => { submit.disabled = false; });
  }

  const list = byId("fileTableBody");
  if (list) {
    const items = [...list.children];
    const search = byId("fileSearchInput");
    const sort = byId("fileOrder");
    const count = byId("fileCountBadge");
    const empty = byId("fileEmpty");
    const collator = new Intl.Collator("zh-CN", {numeric: true, sensitivity: "base"});
    function filter() {
      const words = search.value.toLowerCase().trim().split(/\s+/);
      let matches = 0;
      for (const item of items) {
        const name = item.dataset.filename.toLowerCase();
        item.hidden = !words.every(word => name.includes(word));
        if (!item.hidden) matches++;
      }
      count.textContent = (matches === items.length ? matches : matches + " / " + items.length) + " 个文件";
      empty.hidden = matches > 0;
    }
    function reorder() {
      const ordered = [...items];
      if (sort.value === "old") ordered.reverse();
      if (sort.value === "size") ordered.sort((a, b) => Number(b.dataset.size) - Number(a.dataset.size));
      if (sort.value === "name") ordered.sort((a, b) => collator.compare(a.dataset.filename, b.dataset.filename));
      const fragment = document.createDocumentFragment();
      ordered.forEach(row => fragment.appendChild(row));
      list.appendChild(fragment);
    }
    search.addEventListener("input", filter);
    sort.addEventListener("change", reorder);
    byId("clearQuery")?.addEventListener("click", () => {
      search.value = "";
      filter();
      search.focus();
    });
    document.addEventListener("keydown", event => {
      if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "/" && !event.target.closest("input,textarea,select,[contenteditable]")) {
        event.preventDefault();
        search.focus();
        search.select();
      }
    });
    window.addEventListener("pageshow", () => {
      reorder();
      filter();
    });
  }

  const form = byId("uploadForm");
  if (!form) return;
  const picker = byId("uploadFile");
  const zone = byId("uploadDropzone");
  const picked = byId("uploadFilePicked");
  const button = byId("sendFile");
  const notice = byId("uploadError");
  const panel = byId("uploadPane");
  const done = byId("uploadDone");
  const progress = byId("uploadProgress");
  const meter = progress.querySelector("progress");
  const status = byId("progressText");
  const rename = byId("fileName");
  const pwd = byId("files2Password");
  const web = form.elements.drive_ui;
  const buttonLabel = button.querySelector("span");
  const originalLabel = buttonLabel.textContent;
  let busy = false;

  function failure(text) {
    notice.textContent = text;
    notice.hidden = false;
    notice.scrollIntoView({block: "nearest"});
  }
  function pending(state) {
    busy = state;
    form.setAttribute("aria-busy", String(state));
    Array.from(form.elements).forEach(node => { node.disabled = state; });
    progress.hidden = !state;
    buttonLabel.textContent = state ? "正在上传…" : originalLabel;
  }
  function choose() {
    const file = picker.files[0];
    notice.hidden = true;
    picked.hidden = !file;
    zone.classList.toggle("has-pick", Boolean(file));
    byId("chooseLabel").hidden = Boolean(file);
    byId("chooseHint").hidden = Boolean(file);
    rename.placeholder = file?.name || "默认使用原文件名";
    if (!file) rename.value = "";
    if (!file) return;
    byId("pickedName").textContent = file.name;
    byId("pickedSize").textContent = file.size < 1024 ? file.size + " B" :
      (file.size < 1048576 ? (file.size/1024).toFixed(1) + " KB" : (file.size/1048576).toFixed(2) + " MB");
    validate(file);
  }
  function validate(file) {
    if (!file || !file.size) {
      failure("请重新选择一个有内容的文件。");
      return false;
    }
    if (web && form.dataset.drive === "public" && file.size > 150 * 1024 * 1024) {
      failure("文件超过 150 MB，请压缩或更换文件。");
      return false;
    }
    return true;
  }
  picker.addEventListener("change", choose);
  byId("removePick").addEventListener("click", () => {
    picker.value = "";
    choose();
    picker.focus();
  });
  for (const type of ["dragenter", "dragover", "dragleave", "drop"]) {
    zone.addEventListener(type, event => {
      event.preventDefault();
      if (busy) return;
      zone.classList.toggle("is-dragover", type === "dragenter" || type === "dragover");
      if (type !== "drop") return;
      if (event.dataTransfer.files.length !== 1) {
        failure("一次只能上传一个文件，请重新拖放。");
        return;
      }
      picker.files = event.dataTransfer.files;
      choose();
    });
  }
  for (const link of document.querySelectorAll(".transfer-nav a")) {
    link.addEventListener("click", event => {
      if (busy || (picker.files.length && !window.confirm("离开后需要重新选择文件，确定继续吗？"))) {
        event.preventDefault();
      }
    });
  }
  window.addEventListener("beforeunload", event => {
    if (!busy) return;
    event.preventDefault();
    event.returnValue = true;
  });
  if (!web || !window.XMLHttpRequest || !window.FormData) return;
  form.addEventListener("submit", event => {
    event.preventDefault();
    if (busy || !validate(picker.files[0])) return;
    const payload = new FormData(form);
    notice.hidden = true;
    meter.value = 0;
    status.textContent = "准备上传…";
    pending(true);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", form.action);
    xhr.responseType = "json";
    xhr.setRequestHeader("X-Requested-With", "XMLHttpRequest");
    xhr.upload.onprogress = event => {
      if (!event.lengthComputable) return;
      const value = Math.floor(100 * event.loaded / event.total);
      meter.value = value;
      status.textContent = value === 100 ? "正在保存…" : "已上传 " + value + "%";
    };
    xhr.onerror = xhr.onabort = xhr.ontimeout = () => {
      pending(false);
      failure("连接中断，请先查看文件列表，确认未保存后再试。");
    };
    xhr.onload = () => {
      pending(false);
      const data = xhr.response;
      if (xhr.status !== 200 || !data?.ok) {
        failure(xhr.status === 413 ? "服务器未接受这个大小的文件，请压缩后重试。" :
          (data?.message || "上传没有完成，请确认登录状态和文件大小后重试。"));
        if (pwd && data?.message?.includes("密码")) {
          pwd.focus();
          pwd.select();
        }
        return;
      }
      byId("savedName").textContent = data.filename;
      byId("renamedNotice").hidden = !data.renamed;
      const back = byId("returnPrivate");
      if (back && pwd) {
        back.elements.pwd.value = pwd.value;
        back.hidden = false;
      }
      panel.hidden = true;
      done.hidden = false;
      done.focus();
    };
    xhr.send(payload);
  });
  byId("uploadMore").addEventListener("click", event => {
    event.preventDefault();
    form.reset();
    byId("uploadOptions").open = false;
    done.hidden = true;
    panel.hidden = false;
    choose();
    picker.focus();
  });
})();
