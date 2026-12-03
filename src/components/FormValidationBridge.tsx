"use client";

import { useEffect } from "react";

/**
 * Implements consistent ARIA syncing for :user-invalid plus a WeakMap fallback
 * for browsers lacking CSS :user-invalid support, and announces blur/change
 * validation errors via a single polite visually-hidden live region.
 */
export function FormValidationBridge() {
  useEffect(() => {
    const supportsUserInvalid =
      typeof CSS !== "undefined" && CSS.supports("selector(:user-invalid)");

    const announcer = document.createElement("div");
    announcer.setAttribute("aria-live", "polite");
    announcer.className = "visually-hidden";
    document.body.append(announcer);

    let announceTimer: ReturnType<typeof setTimeout> | undefined;
    let announcedField: Element | null = null;
    const flagged = new WeakSet<Element>();
    const announced = new WeakSet<Element>();
    const dirtyState = new WeakMap<
      Element,
      { hasInteracted: boolean; hasBlurred: boolean }
    >();

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute("aria-describedby", ids.join(" "));
      else el.removeAttribute("aria-describedby");
    };

    const spokenText = (node: HTMLElement) => {
      const copy = node.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      copy
        .querySelectorAll('[role="img"][aria-label]')
        .forEach((n) => n.replaceWith(`${n.getAttribute("aria-label")}: `));
      return (copy.textContent || "").replace(/\s+/g, " ").trim();
    };

    const announceError = (el: HTMLElement) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const errorEl = document.getElementById(errorId);
      if (!errorEl) return;
      const inputEl = el as HTMLInputElement;
      const label = inputEl.labels?.[0]
        ? `${spokenText(inputEl.labels[0])}: `
        : "";
      if (announceTimer) clearTimeout(announceTimer);
      announcer.textContent = "";
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(errorEl);
      }, 500);
    };

    const syncAria = (target: EventTarget | null, announce = false) => {
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches("input, select, textarea")) return;
      if (!target.classList.contains("form-control")) return;

      const control = target as HTMLInputElement;
      const invalid = supportsUserInvalid
        ? control.matches(":user-invalid")
        : control.classList.contains("user-invalid-fallback");

      if (invalid) {
        if (announce && !announced.has(control)) {
          announceError(control);
          announced.add(control);
        }
        control.setAttribute("aria-invalid", "true");
        linkError(control, true);
        flagged.add(control);
      } else if (
        flagged.has(control) ||
        control.getAttribute("aria-invalid") !== "true"
      ) {
        control.setAttribute("aria-invalid", "false");
        linkError(control, false);
        flagged.delete(control);
        announced.delete(control);
        if (announcedField === control) {
          if (announceTimer) clearTimeout(announceTimer);
          announcer.textContent = "";
        }
      }
    };

    const updateFallback = (control: HTMLInputElement, announce = false) => {
      const isValid = control.validity.valid;
      control.classList.toggle("user-invalid-fallback", !isValid);
      control.classList.toggle("user-valid-fallback", isValid);
      syncAria(control, announce);
    };

    const onBlur = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || !el.classList.contains("form-control"))
        return;
      if (!supportsUserInvalid) {
        const state = dirtyState.get(el) || {
          hasInteracted: false,
          hasBlurred: false,
        };
        state.hasBlurred = true;
        dirtyState.set(el, state);
        if (state.hasInteracted) {
          updateFallback(el as HTMLInputElement, true);
        }
        return;
      }
      syncAria(el, true);
    };

    const onInput = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || !el.classList.contains("form-control"))
        return;
      if (!supportsUserInvalid) {
        const state = dirtyState.get(el) || {
          hasInteracted: false,
          hasBlurred: false,
        };
        state.hasInteracted = true;
        dirtyState.set(el, state);
        if (state.hasBlurred) {
          updateFallback(el as HTMLInputElement, false);
        }
        return;
      }
      if (el.hasAttribute("aria-invalid")) syncAria(el, false);
    };

    const onChange = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || !el.classList.contains("form-control"))
        return;
      if (!supportsUserInvalid) {
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        updateFallback(el as HTMLInputElement, true);
        return;
      }
      syncAria(el, true);
    };

    const onInvalid = (e: Event) => {
      const el = e.target;
      if (!(el instanceof HTMLElement) || !el.classList.contains("form-control"))
        return;
      announced.add(el);
      if (!supportsUserInvalid) {
        dirtyState.set(el, { hasInteracted: true, hasBlurred: true });
        updateFallback(el as HTMLInputElement, false);
        return;
      }
      syncAria(el, false);
    };

    document.addEventListener("blur", onBlur, true);
    document.addEventListener("input", onInput);
    document.addEventListener("change", onChange, true);
    document.addEventListener("invalid", onInvalid, true);

    return () => {
      if (announceTimer) clearTimeout(announceTimer);
      document.removeEventListener("blur", onBlur, true);
      document.removeEventListener("input", onInput);
      document.removeEventListener("change", onChange, true);
      document.removeEventListener("invalid", onInvalid, true);
      announcer.remove();
    };
  }, []);

  return null;
}
