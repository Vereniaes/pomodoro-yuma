// Todo:
// -> support floating Picture-in-Picture timer window
//     -> prefer Chrome/Edge Document Picture-in-Picture API
//     -> fall back to Canvas-to-Video MediaStream Picture-in-Picture

// --- Document & Canvas PiP Manager ---

interface DocumentPipWindow extends Window {
  document: Document;
}

interface DocumentPictureInPictureApi {
  requestWindow: (options?: { width?: number; height?: number }) => Promise<DocumentPipWindow>;
}

export interface PipController {
  isOpen: () => boolean;
  open: (sourceCanvas: HTMLCanvasElement | null, initialClock: string, modeLabel: string, accent: string) => Promise<boolean>;
  update: (clockText: string, modeLabel: string, accent: string) => void;
  close: () => void;
}

// Purpose : Provide unified floating PiP window with graceful fallback across browsers
// Input   : onStateChange callback notifying React UI when PiP opens or closes
// Output  : PipController
export function createPipController(onStateChange: (active: boolean) => void): PipController {
  let docPipWindow: DocumentPipWindow | null = null;
  let videoEl: HTMLVideoElement | null = null;

  const close = () => {
    if (docPipWindow && !docPipWindow.closed) {
      docPipWindow.close();
    }
    docPipWindow = null;

    if (document.pictureInPictureElement) {
      void document.exitPictureInPicture().catch(() => {});
    }
    if (videoEl) {
      videoEl.srcObject = null;
      videoEl.remove();
      videoEl = null;
    }
    onStateChange(false);
  };

  const update = (clockText: string, modeLabel: string, accent: string) => {
    if (!docPipWindow || docPipWindow.closed) return;
    const clockNode = docPipWindow.document.getElementById("pip-clock");
    const modeNode = docPipWindow.document.getElementById("pip-mode");
    const barNode = docPipWindow.document.getElementById("pip-accent");
    if (clockNode) clockNode.textContent = clockText;
    if (modeNode) modeNode.textContent = modeLabel;
    if (barNode) barNode.style.background = accent;
  };

  const open = async (
    sourceCanvas: HTMLCanvasElement | null,
    initialClock: string,
    modeLabel: string,
    accent: string,
  ): Promise<boolean> => {
    if (docPipWindow && !docPipWindow.closed) {
      close();
      return false;
    }

    const docPip = (window as unknown as { documentPictureInPicture?: DocumentPictureInPictureApi })
      .documentPictureInPicture;

    if (docPip) {
      try {
        const pipWin = await docPip.requestWindow({ width: 280, height: 170 });
        docPipWindow = pipWin;
        pipWin.document.title = "pomo yuma";
        pipWin.document.body.style.cssText =
          "margin:0;height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0f172a;color:#f8fafc;font-family:'Silkscreen',monospace;overflow:hidden;position:relative;";
        pipWin.document.body.innerHTML = `
          <div id="pip-accent" style="position:absolute;top:0;left:0;right:0;height:4px;background:${accent}"></div>
          <div id="pip-mode" style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;opacity:0.75;margin-bottom:6px">${modeLabel}</div>
          <div id="pip-clock" style="font-size:44px;font-weight:700;letter-spacing:0.04em">${initialClock}</div>
          <div style="font-size:10px;opacity:0.55;margin-top:8px">TAMAKOMA-2</div>
        `;
        pipWin.addEventListener("pagehide", () => {
          docPipWindow = null;
          onStateChange(false);
        });
        onStateChange(true);
        return true;
      } catch {
        // Fall through to video PiP fallback
      }
    }

    if (sourceCanvas && "captureStream" in sourceCanvas && document.pictureInPictureEnabled) {
      try {
        const video = document.createElement("video");
        video.muted = true;
        video.playsInline = true;
        video.srcObject = sourceCanvas.captureStream(15);
        video.style.position = "fixed";
        video.style.opacity = "0";
        video.style.pointerEvents = "none";
        document.body.appendChild(video);
        await video.play();
        await video.requestPictureInPicture();
        videoEl = video;
        video.addEventListener("leavepictureinpicture", () => {
          close();
        });
        onStateChange(true);
        return true;
      } catch {
        close();
        return false;
      }
    }

    return false;
  };

  return {
    isOpen: () => Boolean((docPipWindow && !docPipWindow.closed) || document.pictureInPictureElement),
    open,
    update,
    close,
  };
}

// --- end of Document & Canvas PiP Manager ---
