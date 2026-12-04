"use client";

export async function requestConfirmation(options: {
  title: string;
  message: string;
  confirmLabel?: string;
  reasonLabel?: string;
  minReasonLength?: number;
  maxReasonLength?: number;
}): Promise<{ confirmed: boolean; reason: string }> {
  const dialog = document.createElement("dialog");
  dialog.setAttribute("aria-label", options.title);
  dialog.className = "m-auto w-[min(92vw,32rem)] rounded-2xl border border-surfaceBorder bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/60";
  const form = document.createElement("form");
  form.method = "dialog";
  form.className = "space-y-4 p-6";
  const title = document.createElement("h2");
  title.className = "text-xl font-extrabold";
  title.textContent = options.title;
  const message = document.createElement("p");
  message.className = "whitespace-pre-line text-sm text-foreground/75";
  message.textContent = options.message;
  form.append(title, message);
  let textarea: HTMLTextAreaElement | null = null;
  if (options.reasonLabel) {
    textarea = document.createElement("textarea");
    textarea.setAttribute("aria-label", options.reasonLabel);
    textarea.placeholder = options.reasonLabel;
    textarea.required = true;
    textarea.minLength = options.minReasonLength || 3;
    textarea.maxLength = options.maxReasonLength || 1000;
    textarea.className = "min-h-28 w-full rounded-lg border border-surfaceBorder bg-background p-3";
    form.append(textarea);
  }
  const actions = document.createElement("div");
  actions.className = "flex justify-end gap-3";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.textContent = "Cancel";
  cancel.className = "rounded-lg border border-surfaceBorder px-4 py-2 font-bold";
  const confirm = document.createElement("button");
  confirm.type = "submit";
  confirm.value = "confirm";
  confirm.textContent = options.confirmLabel || "Confirm";
  confirm.className = "rounded-lg bg-primary px-4 py-2 font-bold text-white";
  actions.append(cancel, confirm);
  form.append(actions);
  dialog.append(form);
  document.body.append(dialog);

  return new Promise((resolve) => {
    const finish = (confirmed: boolean) => {
      const reason = textarea?.value.trim() || "";
      dialog.close();
      dialog.remove();
      resolve({ confirmed, reason });
    };
    cancel.addEventListener("click", () => finish(false));
    dialog.addEventListener("cancel", (event) => { event.preventDefault(); finish(false); }, { once: true });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      finish(true);
    });
    dialog.showModal();
    (textarea || cancel).focus();
  });
}
