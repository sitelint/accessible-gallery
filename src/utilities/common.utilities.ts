export class CommonUtilities {

  public static createCSS(content: string, id?: string, media?: string): HTMLStyleElement {
    if (typeof content !== 'string') {
      throw new Error(`[CommonUtilities.createCSS] passed content is not a string. Is type ${typeof content}`);
    }

    const style: HTMLStyleElement = document.createElement('style');

    if (typeof id === 'string') {
      style.id = id;
    }

    if (typeof media === 'string' && media.length > 0) {
      style.setAttribute('media', media);
    }

    style.textContent = content;
    document.head.appendChild(style);

    return style;
  }

  public static createUniqueDOMId(preferredId?: string | undefined): string {
    let createdId: string = typeof preferredId === 'string' ? preferredId : CommonUtilities.getRandomString();

    while (document.getElementById(createdId) !== null) {
      createdId = typeof preferredId === 'string'
        ? `${preferredId}_${CommonUtilities.getRandomString()}`
        : CommonUtilities.getRandomString();
    }

    return createdId;
  }

  public static getHighestZindex(): number {
    const elements: HTMLCollectionOf<Element> = document.getElementsByTagName('*');
    const elementCount: number = elements.length;
    const zIndexes: number[] = [];

    for (let index: number = 0; index < elementCount; index += 1) {
      const zIndex: string = globalThis.getComputedStyle(elements[index], null).getPropertyValue('z-index');

      if (zIndex !== 'auto') {
        zIndexes.push(globalThis.Number(zIndex));
      }
    }

    if (globalThis.Array.isArray(zIndexes) && zIndexes.length > 0) {
      return globalThis.Math.max(...zIndexes);
    }

    return 0;
  }

  public static getRandomString(): string {
    return globalThis.Math.random().toString(36)
      .substring(2);
  }
}
