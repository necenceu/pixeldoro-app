export type ProgressCallback = (loaded: number, total: number) => void;

export class AssetLoader {
  private _images: Map<string, HTMLImageElement> = new Map();

  load(
    manifest: Record<string, string>,
    onProgress?: ProgressCallback,
  ): Promise<void> {
    const entries = Object.entries(manifest);
    const total = entries.length;
    let loaded = 0;

    const promises = entries.map(
      ([key, src]) =>
        new Promise<void>((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            this._images.set(key, img);
            loaded++;
            onProgress?.(loaded, total);
            resolve();
          };
          img.onerror = () => reject(new Error(`Failed to load: ${src}`));
          img.src = src;
        }),
    );

    return Promise.all(promises).then(() => undefined);
  }

  get(key: string): HTMLImageElement {
    const img = this._images.get(key);
    if (!img) {
      throw new Error(`Asset not found: ${key}`);
    }
    return img;
  }
}
