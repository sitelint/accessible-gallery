import 'swiped-events';

import styles from '../dist/styles.bundle.css';
import type { IAccessibleGalleryConfig } from './interfaces/gallery.interfaces';
import { CommonUtilities } from './utilities/common.utilities';

const ARIA_CURRENT = 'aria-current';
const ARIA_HIDDEN = 'aria-hidden';
const ARIA_LABEL = 'aria-label';
const ARIA_LIVE = 'aria-live';
const ARROW_LEFT_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0"/></svg>`;
const ARROW_RIGHT_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"/></svg>`;
const CURSOR_PROGRESS_CLASS = 'cursor-progress';
const DEFAULT_CLOSE_BUTTON_MESSAGE = 'Close dialog';
const DEFAULT_GALLERY_LABEL = 'Image gallery';
const DEFAULT_GALLERY_TITLE = 'Gallery of images in a modal dialog';
const DEFAULT_IMAGE_COUNT_LABEL = '{current} of {total}';
const DEFAULT_LOADING_MESSAGE = 'The image is being loaded';
const DEFAULT_NEXT_IMAGE = 'Next';
const DEFAULT_NEXT_IMAGE_LABEL = 'Next image: {alt}';
const DEFAULT_NAVIGATION_LABEL = 'Go to previous or next image';
const DEFAULT_PREVIOUS_IMAGE = 'Previous';
const DEFAULT_PREVIOUS_IMAGE_LABEL = 'Previous image: {alt}';
const DEFAULT_THUMBNAILS_LABEL = 'Thumbnails';
const DEFAULT_SCROLL_PREVIOUS_DISABLED = 'No more thumbnails backward';
const DEFAULT_SCROLL_NEXT_DISABLED = 'No more thumbnails forward';
const FALSE = 'false';
const FIT_CAPTION_CLASS = 'accessible-gallery-inline__image--fit-caption';
const GALLERY_ACTIVE_CLASS = 'accessible-gallery-active';
const GALLERY_ATTRIBUTE = 'data-accessible-gallery';
const GALLERY_CAPTION_ATTRIBUTE = 'data-accessible-gallery-item-caption';
const GALLERY_CONFIG_ATTRIBUTE = 'data-accessible-gallery-config';
const GALLERY_FIGURE_HEIGHT_ATTRIBUTE = 'data-accessible-gallery-figure-height';
const GALLERY_FIGURE_WIDTH_ATTRIBUTE = 'data-accessible-gallery-figure-width';
const GALLERY_IMAGE_HEIGHT_ATTRIBUTE = 'data-accessible-gallery-image-height';
const GALLERY_IMAGE_WIDTH_ATTRIBUTE = 'data-accessible-gallery-image-width';
const GALLERY_INLINE_ATTRIBUTE = 'data-accessible-gallery-inline';
const GALLERY_ITEM_ATTRIBUTE = 'data-accessible-gallery-item';
const GALLERY_LINK_ATTRIBUTE = 'data-accessible-gallery-link';
const GALLERY_LINK_ID_ATTRIBUTE = 'data-accessible-gallery-link-id';
const GALLERY_THUMBNAIL_ATTRIBUTE = 'data-accessible-gallery-thumbnail';
const GALLERY_TYPE_INLINE = 'inline';
const GALLERY_TYPE_MODAL = 'modal';
const INLINE_IMAGE_PREFIX = 'data:image/';
const INLINE_THUMBNAIL_CLASS = 'accessible-gallery-inline__thumbnail';
const MODAL_ACTIONS_ID = 'accessible_gallery_actions';
const MODAL_CLOSE_BUTTON_ID = 'accessible_gallery_modal_close_button';
const MODAL_HEADING_ID = 'accessible_gallery_heading';
const MODAL_ID = 'accessible_gallery_modal';
const MODAL_IMAGE_CONTAINER_ID = 'accessible_gallery_modal_inner_with_image';
const MODAL_INNER_CONTAINER_ID = 'accessible_gallery_modal_inner_container';
const MODAL_NEXT_BUTTON_ID = 'accessible_gallery_modal_next_image';
const MODAL_PREVIOUS_BUTTON_ID = 'accessible_gallery_modal_previous_image';
const MODAL_THUMBNAILS_CONTAINER_ID = 'accessible_gallery_modal_inner_with_thumbnails';
const SCROLL_FACTOR = 0.8;
const SELECTED_CLASS = 'is-selected';
const SHOW_LOADING_DELAY_MS = 1000;
const STYLE_ID = 'accessible_gallery_styles';
const TRUE = 'true';
const VISUALLY_HIDDEN_CLASS = 'visually-hidden';

const createElementFromHTML = <K extends keyof HTMLElementTagNameMap>(tagName: K, html: string): HTMLElementTagNameMap[K] => {
  const template: HTMLTemplateElement = document.createElement('template');

  template.innerHTML = html;

  const element: Element | null = template.content.firstElementChild;

  if (element === null || element.tagName.toLowerCase() !== tagName) {
    throw new Error(`Expected ${tagName} element`);
  }

  return element as HTMLElementTagNameMap[K];
};

export default class AccessibleGallery {
  private allGalleryItems: HTMLElement[];
  private allThumbnailButtons: NodeListOf<HTMLButtonElement> | null;
  private closeDialogRef: EventListener | null;
  private closeModalButton: HTMLButtonElement | null;
  private currentGalleryItemIndex: number;
  private figCaptionReference: HTMLElement | null;
  private figureReference: HTMLElement | null;
  private galleryContainer: HTMLElement | null;
  private handleClickOutsideRef: EventListener | null;
  private handleImageNavigationActionRef: EventListener | null;
  private handleKeyboardActionRef: ((event: KeyboardEvent) => void) | null;
  private handleSwipeLeftRef: EventListener | null;
  private handleSwipeRightRef: EventListener | null;
  private handleThumbnailOpenRef: Map<HTMLButtonElement, (event: Event) => void>;
  private imageReference: HTMLImageElement | null;
  private inlineCaptionObservers: Map<HTMLElement, ResizeObserver>;
  private inlineCaptionStyles: Map<HTMLElement, HTMLStyleElement>;
  private inlineCurrentIndex: Map<HTMLElement, number>;
  private inlineGalleryItems: Map<HTMLElement, HTMLElement[]>;
  private inlineRoots: Map<HTMLElement, HTMLElement>;
  private inlineThumbnailButtons: Map<HTMLElement, NodeListOf<HTMLButtonElement>>;
  private loadingMessageContainer: HTMLElement | null;
  private modalInnerContainer: HTMLElement | null;
  private modalInnerContainerWithImage: HTMLElement | null;
  private modalInnerContainerWithThumbnails: HTMLElement | null;
  private nextButton: HTMLElement | null;
  private previousButton: HTMLElement | null;
  private showLoadingMessageTimeout: ReturnType<typeof globalThis.setTimeout> | undefined;

  constructor() {
    this.allGalleryItems = [];
    this.allThumbnailButtons = null;
    this.closeDialogRef = null;
    this.closeModalButton = null;
    this.currentGalleryItemIndex = 0;
    this.figCaptionReference = null;
    this.figureReference = null;
    this.galleryContainer = null;
    this.handleClickOutsideRef = null;
    this.handleImageNavigationActionRef = null;
    this.handleKeyboardActionRef = null;
    this.handleSwipeLeftRef = null;
    this.handleSwipeRightRef = null;
    this.handleThumbnailOpenRef = new globalThis.Map();

    this.imageReference = null;
    this.inlineCaptionObservers = new globalThis.Map();
    this.inlineCaptionStyles = new globalThis.Map();
    this.inlineCurrentIndex = new globalThis.Map();
    this.inlineGalleryItems = new globalThis.Map();
    this.inlineRoots = new globalThis.Map();
    this.inlineThumbnailButtons = new globalThis.Map();
    this.loadingMessageContainer = null;

    this.modalInnerContainer = null;
    this.modalInnerContainerWithImage = null;
    this.modalInnerContainerWithThumbnails = null;
    this.nextButton = null;
    this.previousButton = null;
    this.showLoadingMessageTimeout = undefined;
  }

  private applyActions(): void {
    CommonUtilities.createCSS(styles, STYLE_ID);

    const galleries: NodeListOf<HTMLElement> = document.querySelectorAll(`[${GALLERY_ATTRIBUTE}]`);

    galleries.forEach(this.configureGallery.bind(this));
  }

  private assignUniqueId(galleryItem: HTMLElement): void {
    const galleryButton: HTMLElement | null = galleryItem.querySelector<HTMLElement>(`[${GALLERY_LINK_ATTRIBUTE}]`);

    if (galleryButton === null) {
      return;
    }

    galleryButton.dataset.accessibleGalleryLinkId = CommonUtilities.createUniqueDOMId();
  }

  private closeDialog(): void {
    const existingElement: HTMLElement | null = document.getElementById(MODAL_ID);
    const existingModalDialog: HTMLDialogElement | null = existingElement instanceof HTMLDialogElement ? existingElement : null;

    this.removeAllEventListeners();

    if (existingModalDialog === null) {
      return;
    }

    document.body.classList.remove(GALLERY_ACTIVE_CLASS);
    existingModalDialog.close();
    existingModalDialog.remove();

    if (this.loadingMessageContainer !== null) {
      this.loadingMessageContainer.remove();
    }
  }

  private configureGallery(gallery: HTMLElement): void {
    const items: HTMLElement[] = globalThis.Array.from<HTMLElement>(gallery.querySelectorAll(`[${GALLERY_ITEM_ATTRIBUTE}]`));

    this.inlineGalleryItems.set(gallery, items);
    items.forEach(this.assignUniqueId.bind(this));

    this.galleryContainer = gallery;

    const config: IAccessibleGalleryConfig = this.getGalleryConfig();
    const galleryInline: boolean = gallery.hasAttribute(GALLERY_INLINE_ATTRIBUTE)
      || config.inline === true
      || config.galleryType === GALLERY_TYPE_INLINE;

    if (galleryInline) {
      this.createInlineGallery(gallery);

      return;
    }

    gallery.querySelectorAll<HTMLElement>(`[${GALLERY_LINK_ATTRIBUTE}]`).forEach(this.registerGalleryLink.bind(this));
  }

  private createFigureWithImage(image: HTMLImageElement, altSource: string | undefined, appendTarget: Element, imageId: string | null, showCaption = true): void {
    globalThis.clearTimeout(this.showLoadingMessageTimeout);

    const existingFigure: Element | null = appendTarget.querySelector('figure');

    if (existingFigure !== null) {
      existingFigure.remove();
    }

    this.figureReference = createElementFromHTML('figure', '<figure></figure>');
    this.figCaptionReference = null;
    this.imageReference = createElementFromHTML('img', '<img loading="lazy">');

    const alt: string = image.getAttribute('alt') ?? '';
    const explicitCaption: string = image.getAttribute(GALLERY_CAPTION_ATTRIBUTE)?.trim() ?? '';
    const hasExplicitCaption: boolean = explicitCaption.length > 0;
    const caption: string = hasExplicitCaption ? explicitCaption : alt.trim();
    const renderCaption: boolean = showCaption && caption.length > 0;
    const isInlineImage: boolean = this.isInlineImage(image.src);

    if (imageId !== null) {
      this.imageReference.id = imageId;
    }

    this.imageReference.alt = renderCaption && hasExplicitCaption === false ? '' : alt;
    this.imageReference.src = isInlineImage ? image.src : (altSource ?? '');

    this.figureReference.appendChild(this.imageReference);

    if (renderCaption) {
      this.figCaptionReference = createElementFromHTML('figcaption', '<figcaption></figcaption>');
      this.figCaptionReference.textContent = caption;
      this.figureReference.appendChild(this.figCaptionReference);
    }

    appendTarget.appendChild(this.figureReference);

    this.modalInnerContainer = appendTarget instanceof HTMLElement ? appendTarget : null;

    this.imageReference.addEventListener(
      'load',
      this.removeLoadingMessage.bind(this),
      {
        once: true
      });

    this.createLoadingMessageContainer();
    this.createLoadingMessage(alt, isInlineImage);

    this.setCursorToProgress();
    this.removeCursorProgressOnImageLoadedOrError();
  }

  private createInlineGallery(container: HTMLElement): void {
    const items: HTMLElement[] = this.getInlineItems(container);

    if (this.hasItems(items) === false) {
      return;
    }

    this.galleryContainer = container;

    const config: IAccessibleGalleryConfig = this.getGalleryConfig();
    const root: HTMLElement = createElementFromHTML('section', `
      <section class="accessible-gallery-inline">
        <div class="accessible-gallery-inline__image">
          <nav class="accessible-gallery-inline__actions">
            <button type="button" class="accessible-gallery-inline__previous-image">${ARROW_LEFT_ICON}</button>
            <span class="accessible-gallery-inline__count" aria-live="polite" aria-atomic="${TRUE}"></span>
            <button type="button" class="accessible-gallery-inline__next-image">${ARROW_RIGHT_ICON}</button>
          </nav>
        </div>
        <nav class="accessible-gallery-inline__thumbnails">
          <button type="button" class="accessible-gallery-inline__scroll-previous">${ARROW_LEFT_ICON}<span class="${VISUALLY_HIDDEN_CLASS}"></span></button>
          <div class="accessible-gallery-inline__thumbnails-viewport"><ul></ul></div>
          <button type="button" class="accessible-gallery-inline__scroll-next">${ARROW_RIGHT_ICON}<span class="${VISUALLY_HIDDEN_CLASS}"></span></button>
        </nav>
      </section>`);

    root.id = CommonUtilities.createUniqueDOMId('accessible_gallery_inline');
    root.setAttribute(ARIA_LABEL, this.getLabel(config.galleryLabel, DEFAULT_GALLERY_LABEL));

    const imageContainer: HTMLElement | null = root.querySelector<HTMLElement>('.accessible-gallery-inline__image');
    const nav: HTMLElement | null = root.querySelector<HTMLElement>('.accessible-gallery-inline__actions');
    const previousButton: HTMLButtonElement | null = root.querySelector<HTMLButtonElement>('.accessible-gallery-inline__previous-image');
    const count: HTMLElement | null = root.querySelector<HTMLElement>('.accessible-gallery-inline__count');
    const nextButton: HTMLButtonElement | null = root.querySelector<HTMLButtonElement>('.accessible-gallery-inline__next-image');
    const thumbnailsWrapper: HTMLElement | null = root.querySelector<HTMLElement>('.accessible-gallery-inline__thumbnails');
    const scrollPreviousButton: HTMLButtonElement | null = root.querySelector<HTMLButtonElement>('.accessible-gallery-inline__scroll-previous');
    const viewport: HTMLElement | null = root.querySelector<HTMLElement>('.accessible-gallery-inline__thumbnails-viewport');
    const thumbnailsList: HTMLElement | null = viewport?.querySelector<HTMLElement>('ul') ?? null;
    const scrollNextButton: HTMLButtonElement | null = root.querySelector<HTMLButtonElement>('.accessible-gallery-inline__scroll-next');

    if (imageContainer === null || nav === null || previousButton === null || count === null || nextButton === null || thumbnailsWrapper === null || scrollPreviousButton === null || viewport === null || thumbnailsList === null || scrollNextButton === null) {
      return;
    }

    imageContainer.id = CommonUtilities.createUniqueDOMId('accessible_gallery_inline_image_container');

    const normalizeSize = (value: string | number | null | undefined): string | null => {
      if (value === undefined || value === null || value === '') {
        return null;
      }

      if (typeof value === 'number') {
        return `${globalThis.String(value)}px`;
      }

      return value;
    };

    const configWidth: string | null = normalizeSize(config.figureWidth ?? config.imageWidth ?? container.getAttribute(GALLERY_FIGURE_WIDTH_ATTRIBUTE) ?? container.getAttribute(GALLERY_IMAGE_WIDTH_ATTRIBUTE) ?? null);
    const configHeight: string | null = normalizeSize(config.figureHeight ?? config.imageHeight ?? container.getAttribute(GALLERY_FIGURE_HEIGHT_ATTRIBUTE) ?? container.getAttribute(GALLERY_IMAGE_HEIGHT_ATTRIBUTE) ?? null);

    if (configWidth !== null) {
      imageContainer.style.setProperty('--accessible-gallery-figure-width', configWidth);
    }

    if (configHeight !== null) {
      imageContainer.style.setProperty('--accessible-gallery-figure-height', configHeight);
    }

    nav.setAttribute(ARIA_LABEL, this.getLabel(config.navigationLabel, DEFAULT_NAVIGATION_LABEL));
    previousButton.id = CommonUtilities.createUniqueDOMId('accessible_gallery_inline_previous_image');
    count.id = CommonUtilities.createUniqueDOMId('accessible_gallery_inline_count');
    nextButton.id = CommonUtilities.createUniqueDOMId('accessible_gallery_inline_next_image');
    thumbnailsWrapper.setAttribute(ARIA_LABEL, this.getLabel(config.inlineGalleryThumbnailsLabel, DEFAULT_THUMBNAILS_LABEL));
    const scrollPreviousButtonLabel: HTMLElement | null = scrollPreviousButton.querySelector<HTMLElement>(`.${VISUALLY_HIDDEN_CLASS}`);
    const scrollNextButtonLabel: HTMLElement | null = scrollNextButton.querySelector<HTMLElement>(`.${VISUALLY_HIDDEN_CLASS}`);

    if (scrollPreviousButtonLabel !== null) {
      scrollPreviousButtonLabel.textContent = this.getLabel(config.previousImage, DEFAULT_PREVIOUS_IMAGE);
    }

    if (scrollNextButtonLabel !== null) {
      scrollNextButtonLabel.textContent = this.getLabel(config.nextImage, DEFAULT_NEXT_IMAGE);
    }

    if (container.parentNode === null) {
      document.body.appendChild(root);
    } else {
      container.parentNode.insertBefore(root, container);
    }

    container.remove();

    this.inlineRoots.set(container, root);
    this.inlineCurrentIndex.set(container, 0);

    this.renderInlineThumbnails(container, thumbnailsList);

    const thumbButtons: NodeListOf<HTMLButtonElement> = thumbnailsList.querySelectorAll<HTMLButtonElement>('button');

    this.inlineThumbnailButtons.set(container, thumbButtons);
    this.updateInlineView(container, 0);

    previousButton.addEventListener('click', this.handleInlineNavigation.bind(this, container, -1));
    nextButton.addEventListener('click', this.handleInlineNavigation.bind(this, container, 1));

    const handleScrollPrevious = (): void => {
      viewport.scrollBy({
        behavior: 'smooth',
        left: -viewport.clientWidth * SCROLL_FACTOR
      });
    };

    const handleScrollNext = (): void => {
      viewport.scrollBy({
        behavior: 'smooth',
        left: viewport.clientWidth * SCROLL_FACTOR
      });
    };

    scrollPreviousButton.addEventListener('click', handleScrollPrevious);
    scrollNextButton.addEventListener('click', handleScrollNext);

    const updateScrollState = (): void => {
      const isPreviousDisabled = viewport.scrollLeft <= 0;
      const isNextDisabled = viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 1;

      scrollPreviousButton.disabled = isPreviousDisabled;
      scrollNextButton.disabled = isNextDisabled;

      if (isPreviousDisabled) {
        scrollPreviousButton.setAttribute(ARIA_LABEL, this.getLabel(config.inlineGalleryScrollPreviousDisabledLabel, DEFAULT_SCROLL_PREVIOUS_DISABLED));
      } else {
        scrollPreviousButton.removeAttribute(ARIA_LABEL);
      }

      if (isNextDisabled) {
        scrollNextButton.setAttribute(ARIA_LABEL, this.getLabel(config.inlineGalleryScrollNextDisabledLabel, DEFAULT_SCROLL_NEXT_DISABLED));
      } else {
        scrollNextButton.removeAttribute(ARIA_LABEL);
      }
    };

    viewport.addEventListener('scroll', updateScrollState);
    globalThis.setTimeout(updateScrollState, 0);

    thumbnailsList.addEventListener('keydown', this.handleInlineThumbnailKeydown.bind(this, container, thumbnailsList));
    imageContainer.addEventListener('click', this.handleInlineImageClick.bind(this, container));
  }

  private createLoadingMessage(imageAlt: string, isInlineImage: boolean): void {
    if (isInlineImage) {
      this.removeLoadingMessage();

      return;
    }

    if (this.loadingMessageContainer === null) {
      return;
    }

    const galleryConfig: IAccessibleGalleryConfig = this.getGalleryConfig();
    const message: string = `${galleryConfig.loadingMessage}: ${imageAlt}`;

    this.showLoadingMessageTimeout = globalThis.setTimeout((): void => {
      if (this.loadingMessageContainer === null) {
        return;
      }

      this.loadingMessageContainer.textContent = message;
      this.loadingMessageContainer.style.zIndex = globalThis.String(CommonUtilities.getHighestZindex());
    }, SHOW_LOADING_DELAY_MS);
  }

  private createLoadingMessageContainer(): void {
    if (this.loadingMessageContainer !== null) {
      this.loadingMessageContainer.remove();
    }

    if (this.modalInnerContainer === null) {
      return;
    }

    this.loadingMessageContainer = createElementFromHTML('span', '<span></span>');
    this.loadingMessageContainer.setAttribute(ARIA_LIVE, 'polite');
    this.loadingMessageContainer.setAttribute('id', 'accessible_gallery_a11y');

    this.modalInnerContainer.appendChild(this.loadingMessageContainer);
  }

  private createThumbnail(target: HTMLElement | null, list: HTMLElement, image: HTMLImageElement): void {
    const thumbnailSrc: string | null = image.getAttribute(GALLERY_THUMBNAIL_ATTRIBUTE);
    const caption: string | null = image.getAttribute(GALLERY_CAPTION_ATTRIBUTE);
    const galleryLinkButton: HTMLElement | null = image.closest(`[${GALLERY_LINK_ATTRIBUTE}]`);

    if (thumbnailSrc === null || galleryLinkButton === null) {
      return;
    }

    const li: HTMLElement = createElementFromHTML('li', '<li><button type="button"><img loading="lazy"></button></li>');
    const button: HTMLButtonElement | null = li.querySelector<HTMLButtonElement>('button');
    const img: HTMLImageElement | null = li.querySelector<HTMLImageElement>('img');
    const isSelected: boolean = target !== null && galleryLinkButton.dataset.accessibleGalleryLinkId === target.dataset.accessibleGalleryLinkId;

    if (button === null || img === null) {
      return;
    }

    button.dataset.src = image.src;
    button.type = 'button';
    button.dataset.accessibleGalleryLinkId = galleryLinkButton.dataset.accessibleGalleryLinkId;

    img.alt = `${image.alt} thumbnail`;
    img.src = thumbnailSrc.length > 0 ? thumbnailSrc : image.src;

    button.setAttribute(ARIA_CURRENT, isSelected ? TRUE : FALSE);

    if (caption !== null && caption.length > 0) {
      img.dataset.accessibleGalleryItemCaption = caption;
    }

    list.appendChild(li);
  }

  private createThumbnailsList(target: HTMLElement | null = null): void {
    if (this.galleryContainer === null) {
      return;
    }

    const thumbnails: HTMLImageElement[] = globalThis.Array.from<HTMLImageElement>(this.galleryContainer.querySelectorAll(`[${GALLERY_THUMBNAIL_ATTRIBUTE}]`));

    if (globalThis.Array.isArray(thumbnails) === false || thumbnails.length === 0) {
      return;
    }

    const thumbnailsList: HTMLElement = createElementFromHTML('ul', '<ul></ul>');

    thumbnails.forEach(this.createThumbnail.bind(this, target, thumbnailsList));

    if (this.modalInnerContainerWithThumbnails === null) {
      return;
    }

    this.modalInnerContainerWithThumbnails.appendChild(thumbnailsList);
    this.allThumbnailButtons = this.modalInnerContainerWithThumbnails.querySelectorAll(`[${GALLERY_LINK_ID_ATTRIBUTE}]`);
  }

  private findGalleryItemIndex(clickedItem: HTMLElement): void {
    this.currentGalleryItemIndex = this.allGalleryItems.findIndex((item: HTMLElement): boolean => {
      return item === clickedItem;
    });
  }

  private fitInlineCaptionToImage(imageContainer: HTMLElement): void {
    const fitCaption: boolean = this.getGalleryConfig().fitCaptionToImageWidth ?? true;
    const existingObserver: ResizeObserver | undefined = this.inlineCaptionObservers.get(imageContainer);

    if (existingObserver !== undefined) {
      existingObserver.disconnect();
      this.inlineCaptionObservers.delete(imageContainer);
    }

    const image: HTMLImageElement | null = imageContainer.querySelector('img');
    const caption: HTMLElement | null = imageContainer.querySelector('figcaption');

    if (fitCaption === false) {
      imageContainer.classList.remove(FIT_CAPTION_CLASS);
    } else if (caption !== null) {
      imageContainer.classList.add(FIT_CAPTION_CLASS);
    }

    if (image === null || fitCaption === false || caption === null) {
      const existingStyle: HTMLStyleElement | undefined = this.inlineCaptionStyles.get(imageContainer);

      if (existingStyle !== undefined) {
        existingStyle.remove();
        this.inlineCaptionStyles.delete(imageContainer);
      }

      return;
    }

    const captionClass: string = CommonUtilities.createUniqueDOMId('accessible_gallery_caption_fit');

    caption.id = captionClass;
    caption.classList.add(captionClass);

    let captionStyle: HTMLStyleElement | undefined = this.inlineCaptionStyles.get(imageContainer);

    if (captionStyle === undefined) {
      captionStyle = createElementFromHTML('style', '<style></style>');
      captionStyle.id = CommonUtilities.createUniqueDOMId('accessible_gallery_caption_fit_styles');
      document.head.appendChild(captionStyle);
      this.inlineCaptionStyles.set(imageContainer, captionStyle);
    }

    const styleElement: HTMLStyleElement = captionStyle;

    const updateWidths = (): void => {
      const imageRect: DOMRect = image.getBoundingClientRect();
      const imageAspectRatio: number = image.naturalHeight > 0 ? image.naturalWidth / image.naturalHeight : 0;
      const renderedImageWidth: number = imageAspectRatio > 0
        ? globalThis.Math.min(imageRect.width, imageRect.height * imageAspectRatio)
        : imageRect.width;

      styleElement.textContent = `.${captionClass} { width: ${renderedImageWidth}px; }`;
    };

    const ResizeObserverConstructor: typeof ResizeObserver | undefined = globalThis.ResizeObserver;

    if (ResizeObserverConstructor !== undefined) {
      const observer: ResizeObserver = new ResizeObserverConstructor(updateWidths);

      observer.observe(image);
      this.inlineCaptionObservers.set(imageContainer, observer);
    }

    image.addEventListener('load', updateWidths, { once: true });

    if (image.complete) {
      globalThis.requestAnimationFrame(updateWidths);
    }
  }

  private formatTemplate(template: string, values: Record<string, string | number>): string {
    return template.replace(/\{(\w+)\}/g, (_match: string, key: string): string => {
      return globalThis.Object.hasOwn(values, key) ? globalThis.String(values[key]) : '';
    });
  }

  private getGalleryConfig(): IAccessibleGalleryConfig {
    const defaultConfig: IAccessibleGalleryConfig = {
      closeButtonMessage: DEFAULT_CLOSE_BUTTON_MESSAGE,
      fitCaptionToImageWidth: true,
      galleryLabel: DEFAULT_GALLERY_LABEL,
      galleryTitle: DEFAULT_GALLERY_TITLE,
      galleryType: GALLERY_TYPE_MODAL,
      imageCountLabel: DEFAULT_IMAGE_COUNT_LABEL,
      loadingMessage: DEFAULT_LOADING_MESSAGE,
      navigationLabel: DEFAULT_NAVIGATION_LABEL,
      nextImage: DEFAULT_NEXT_IMAGE,
      nextImageLabel: DEFAULT_NEXT_IMAGE_LABEL,
      previousImage: DEFAULT_PREVIOUS_IMAGE,
      previousImageLabel: DEFAULT_PREVIOUS_IMAGE_LABEL,
      inlineGalleryThumbnailsLabel: DEFAULT_THUMBNAILS_LABEL,
      inlineGalleryScrollPreviousDisabledLabel: DEFAULT_SCROLL_PREVIOUS_DISABLED,
      inlineGalleryScrollNextDisabledLabel: DEFAULT_SCROLL_NEXT_DISABLED,
      inlineGalleryCaption: false
    };

    if (this.galleryContainer === null) {
      return defaultConfig;
    }

    const customConfig: string | null = this.galleryContainer.getAttribute(GALLERY_CONFIG_ATTRIBUTE);

    if (customConfig === null) {
      return defaultConfig;
    }

    try {
      const parsedConfig: unknown = globalThis.JSON.parse(customConfig);

      if (typeof parsedConfig === 'object' && parsedConfig !== null && globalThis.Array.isArray(parsedConfig) === false) {
        return {
          ...defaultConfig,
          ...(parsedConfig as Partial<IAccessibleGalleryConfig>)
        };
      }
    } catch {
      return defaultConfig;
    }

    return defaultConfig;
  }

  private getGalleryItemAlt(items: HTMLElement[], index: number): string {
    const image: HTMLImageElement | null = items[index]?.querySelector('img') ?? null;

    if (image === null) {
      return '';
    }

    return image.alt;
  }

  private getInlineCurrentIndex(container: HTMLElement): number {
    return this.inlineCurrentIndex.get(container) ?? 0;
  }

  private getInlineItems(container: HTMLElement): HTMLElement[] {
    return this.inlineGalleryItems.get(container) ?? [];
  }

  private getLabel(value: string | undefined, fallback: string): string {
    return typeof value === 'string' && value.length > 0 ? value : fallback;
  }

  private getNextImage(): void {
    this.navigateToImage(this.currentGalleryItemIndex + 1);
  }

  private getPreviousImage(): void {
    this.navigateToImage(this.currentGalleryItemIndex - 1);
  }

  private handleClickOutside(event: Event): void {
    if (event.type === 'keydown') {
      const key: string | undefined = event instanceof KeyboardEvent ? event.key : undefined;
      const code: string | undefined = event instanceof KeyboardEvent ? event.code : undefined;

      if ((key !== undefined && key !== 'Escape') || (code !== undefined && code !== 'Escape')) {
        return;
      }

      this.closeDialog();
      event.preventDefault();

      return;
    }

    const target: Element | null = event.target instanceof Element ? event.target : null;

    if (target === null) {
      return;
    }

    const modalDialogImageContainer: Element | null = target.closest(`#${MODAL_IMAGE_CONTAINER_ID}`);
    const actionButtonsContainer: Element | null = target.closest(`#${MODAL_ACTIONS_ID}`);
    const thumbnailImage: Element | null = target.closest(`[${GALLERY_LINK_ID_ATTRIBUTE}]`);

    if (thumbnailImage !== null) {
      event.preventDefault();

      return;
    }

    if (modalDialogImageContainer === null && actionButtonsContainer === null) {
      this.closeDialog();
      event.preventDefault();
    }
  }

  private handleGalleryLinkClick(link: HTMLElement, event?: Event): void {
    if (event !== undefined) {
      event.preventDefault();
      event.stopPropagation();
    }

    this.handleOpenAction(link);
  }

  private handleImageNavigationAction(event: Event): void {
    const target: Element | null = event.target instanceof Element ? event.target : null;

    if (target === null) {
      return;
    }

    if (event.type === 'keydown') {
      const key: string | undefined = event instanceof KeyboardEvent ? event.key : undefined;
      const code: string | undefined = event instanceof KeyboardEvent ? event.code : undefined;

      if ((key !== undefined && key !== 'Escape') || (code !== undefined && code !== 'Escape')) {
        return;
      }
    }

    const nextButton: Element | null = target.closest(`#${MODAL_NEXT_BUTTON_ID}`);
    const previousButton: Element | null = target.closest(`#${MODAL_PREVIOUS_BUTTON_ID}`);

    if (nextButton !== null) {
      this.getNextImage();
    } else if (previousButton !== null) {
      this.getPreviousImage();
    }

    event.preventDefault();
  }

  private handleInlineImageClick(container: HTMLElement, event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.galleryContainer = container;
    this.allGalleryItems = this.getInlineItems(container);
    this.currentGalleryItemIndex = this.getInlineCurrentIndex(container);

    const selectedLink: HTMLElement | null = this.allGalleryItems[this.currentGalleryItemIndex]?.querySelector<HTMLElement>(`[${GALLERY_LINK_ATTRIBUTE}]`) ?? null;

    if (selectedLink !== null) {
      this.handleOpenAction(selectedLink, container);
    }
  }

  private handleInlineNavigation(container: HTMLElement, offset: number, event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.updateInlineView(container, this.getInlineCurrentIndex(container) + offset);
  }

  private handleInlineThumbnailKeydown(container: HTMLElement, list: HTMLElement, event: KeyboardEvent): void {
    const buttons: HTMLButtonElement[] = globalThis.Array.from<HTMLButtonElement>(list.querySelectorAll('button'));
    const activeButton: HTMLButtonElement | null = document.activeElement instanceof HTMLButtonElement ? document.activeElement : null;
    const currentIndex: number = activeButton === null ? -1 : buttons.indexOf(activeButton);

    if (currentIndex < 0) {
      return;
    }

    let nextIndex: number = currentIndex;

    if (event.key === 'ArrowRight' || event.code === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % buttons.length;
    } else if (event.key === 'ArrowLeft' || event.code === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = buttons.length - 1;
    } else {
      return;
    }

    const nextButton: HTMLButtonElement | undefined = buttons[nextIndex];

    if (nextButton === undefined) {
      return;
    }

    nextButton.focus();
    this.updateInlineView(container, nextIndex);
    event.preventDefault();
  }

  private handleInlineThumbnailSelect(container: HTMLElement, index: number): void {
    this.updateInlineView(container, index);
  }

  private handleKeyboardAction(event: KeyboardEvent): void {
    const isArrowRight: boolean = event.code === 'ArrowRight' || event.key === 'ArrowRight';

    if (isArrowRight) {
      this.getNextImage();
      event.preventDefault();

      return;
    }

    const isArrowLeft: boolean = event.code === 'ArrowLeft' || event.key === 'ArrowLeft';

    if (isArrowLeft) {
      this.getPreviousImage();
      event.preventDefault();
    }
  }

  private handleOpenAction(target: HTMLElement, container?: HTMLElement): void {
    const galleryContainer: HTMLElement | null = container === undefined ? target.closest<HTMLElement>(`[${GALLERY_ATTRIBUTE}]`) : container;

    if (galleryContainer === null) {
      return;
    }

    if (typeof target.dataset.accessibleGalleryLink !== 'string') {
      return;
    }

    this.galleryContainer = galleryContainer;
    this.allGalleryItems = globalThis.Array.from<HTMLElement>(galleryContainer.querySelectorAll(`[${GALLERY_ITEM_ATTRIBUTE}]`));

    this.allGalleryItems.forEach(this.assignUniqueId.bind(this));

    const clickedItem: HTMLElement | null = target.closest<HTMLElement>(`[${GALLERY_ITEM_ATTRIBUTE}]`);

    if (clickedItem === null) {
      return;
    }

    this.findGalleryItemIndex(clickedItem);
    this.showImage(target);

    this.handleKeyboardActionRef = this.handleKeyboardAction.bind(this);
    document.addEventListener('keydown', this.handleKeyboardActionRef);
  }

  private handleSwipeLeft(): void {
    this.getNextImage();
  }

  private handleSwipeRight(): void {
    this.getPreviousImage();
  }

  private handleThumbnailOpen(event: Event): void {
    const targetButton: HTMLButtonElement | null = event.currentTarget instanceof HTMLButtonElement ? event.currentTarget : null;

    if (targetButton === null) {
      return;
    }

    this.showOriginalImageFromThumbnail(targetButton);
  }

  private hasItems(items: HTMLElement[] | null | undefined): boolean {
    return globalThis.Array.isArray(items) && items.length > 0;
  }

  private isInlineImage(src: string): boolean {
    return src.startsWith(INLINE_IMAGE_PREFIX);
  }

  private navigateToImage(index: number): void {
    if (this.hasItems(this.allGalleryItems) === false) {
      return;
    }

    const previousIndex: number = this.currentGalleryItemIndex;

    this.currentGalleryItemIndex = ((index % this.allGalleryItems.length) + this.allGalleryItems.length) % this.allGalleryItems.length;

    const item: HTMLElement | undefined = this.allGalleryItems[this.currentGalleryItemIndex];

    if (item === undefined) {
      return;
    }

    const button: HTMLElement | null = item.querySelector(`[${GALLERY_LINK_ATTRIBUTE}]`);
    const buttonThumbnail: HTMLImageElement | null = button?.querySelector('img') ?? null;

    if (button === null || buttonThumbnail === null || this.modalInnerContainerWithImage === null) {
      return;
    }

    this.createFigureWithImage(buttonThumbnail, button.dataset.src, this.modalInnerContainerWithImage, 'accessible_gallery_image');
    this.updateModalNavigationLabels();

    if (index >= previousIndex) {
      this.preloadNextNextImage();
    } else {
      this.preloadPreviousNextImage();
    }
  }

  private preloadImage(href: string): void {
    const existingLink: HTMLLinkElement | null = document.querySelector(`link[href="${href}"]`);

    if (existingLink !== null) {
      return;
    }

    const linkElement: HTMLLinkElement = createElementFromHTML('link', '<link>');

    linkElement.rel = 'preload';
    linkElement.as = 'image';
    linkElement.href = href;

    document.head.appendChild(linkElement);
  }

  private preloadNextNextImage(): void {
    let nextGalleryItemIndex: number = this.currentGalleryItemIndex + 1;

    if (nextGalleryItemIndex > (this.allGalleryItems.length - 1)) {
      nextGalleryItemIndex = 0;
    }

    const galleryButton: HTMLElement | null = this.allGalleryItems[nextGalleryItemIndex]?.querySelector<HTMLElement>(`[${GALLERY_LINK_ATTRIBUTE}]`) ?? null;

    if (galleryButton !== null) {
      this.preloadImage(galleryButton.dataset.src ?? '');
    }
  }

  private preloadPreviousNextImage(): void {
    let nextGalleryItemIndex: number = this.currentGalleryItemIndex - 1;

    if (nextGalleryItemIndex < 0) {
      nextGalleryItemIndex = this.allGalleryItems.length - 1;
    }

    const galleryButton: HTMLElement | null = this.allGalleryItems[nextGalleryItemIndex]?.querySelector<HTMLElement>(`[${GALLERY_LINK_ATTRIBUTE}]`) ?? null;

    if (galleryButton !== null) {
      this.preloadImage(galleryButton.dataset.src ?? '');
    }
  }

  private registerGalleryLink(link: HTMLElement): void {
    const handleOpen: EventListener = this.handleGalleryLinkClick.bind(this, link);

    link.addEventListener('click', handleOpen);
  }

  private registerThumbnailHandler(thumbnail: HTMLButtonElement): void {
    const handler: (event: Event) => void = this.handleThumbnailOpen.bind(this);

    this.handleThumbnailOpenRef.set(thumbnail, handler);
    thumbnail.addEventListener('click', handler);
  }

  private removeAllEventListeners(): void {
    if (this.handleKeyboardActionRef !== null) {
      document.removeEventListener('keydown', this.handleKeyboardActionRef);
      this.handleKeyboardActionRef = null;
    }

    if (this.handleImageNavigationActionRef !== null) {
      if (this.previousButton !== null) {
        this.previousButton.removeEventListener('click', this.handleImageNavigationActionRef);
      }

      if (this.nextButton !== null) {
        this.nextButton.removeEventListener('click', this.handleImageNavigationActionRef);
      }

      this.handleImageNavigationActionRef = null;
    }

    if (this.handleClickOutsideRef !== null) {
      document.removeEventListener('click', this.handleClickOutsideRef);
      document.removeEventListener('keydown', this.handleClickOutsideRef);
      this.handleClickOutsideRef = null;
    }

    if (this.closeDialogRef !== null) {
      if (this.closeModalButton !== null) {
        this.closeModalButton.removeEventListener('click', this.closeDialogRef);
      }

      this.closeDialogRef = null;
    }

    if (this.handleSwipeLeftRef !== null) {
      document.removeEventListener('swiped-left', this.handleSwipeLeftRef);
      this.handleSwipeLeftRef = null;
    }

    if (this.handleSwipeRightRef !== null) {
      document.removeEventListener('swiped-right', this.handleSwipeRightRef);
      this.handleSwipeRightRef = null;
    }

    this.handleThumbnailOpenRef.forEach(this.removeThumbnailHandler);
    this.handleThumbnailOpenRef.clear();
  }

  private removeCursorProgressOnImageLoadedOrError(): void {
    if (this.imageReference === null) {
      return;
    }

    this.imageReference.addEventListener('load', this.removeCursorToProgress.bind(this), { once: true });
    this.imageReference.addEventListener('error', this.removeCursorToProgress.bind(this), { once: true });
  }

  private removeCursorToProgress(): void {
    document.body.classList.remove(CURSOR_PROGRESS_CLASS);
  }

  private removeLoadingMessage(): void {
    globalThis.clearTimeout(this.showLoadingMessageTimeout);

    if (this.loadingMessageContainer === null) {
      return;
    }

    this.loadingMessageContainer.style.zIndex = '-1';
    this.loadingMessageContainer.textContent = '';
  }

  private removeThumbnailHandler(handler: (event: Event) => void, button: HTMLButtonElement): void {
    button.removeEventListener('click', handler);
  }

  private renderInlineThumbnail(container: HTMLElement, list: HTMLElement, item: HTMLElement, index: number): void {
    const galleryButton: HTMLElement | null = item.querySelector<HTMLElement>(`[${GALLERY_LINK_ATTRIBUTE}]`);
    const image: HTMLImageElement | null = galleryButton?.querySelector<HTMLImageElement>('img') ?? null;

    if (galleryButton === null || image === null) {
      return;
    }

    const thumbnailSrc: string | null = image.getAttribute(GALLERY_THUMBNAIL_ATTRIBUTE);
    const li: HTMLElement = createElementFromHTML('li', `<li><button type="button" class="${INLINE_THUMBNAIL_CLASS}"><img loading="lazy"></button></li>`);
    const button: HTMLButtonElement | null = li.querySelector<HTMLButtonElement>('button');
    const img: HTMLImageElement | null = li.querySelector<HTMLImageElement>('img');

    if (button === null || img === null) {
      return;
    }

    button.dataset.index = globalThis.String(index);

    img.alt = `${image.alt} thumbnail`;
    img.src = thumbnailSrc !== null && thumbnailSrc.length > 0 ? thumbnailSrc : image.src;

    list.appendChild(li);

    button.addEventListener('click', this.handleInlineThumbnailSelect.bind(this, container, index));
  }

  private renderInlineThumbnails(container: HTMLElement, list: HTMLElement): void {
    const items: HTMLElement[] = this.getInlineItems(container);

    if (this.hasItems(items) === false) {
      return;
    }

    items.forEach(this.renderInlineThumbnail.bind(this, container, list));
  }

  private setCursorToProgress(): void {
    document.body.classList.add(CURSOR_PROGRESS_CLASS);
  }

  private setInlineCount(count: HTMLElement, current: number, total: number, template: string): void {
    const currentToken = '{current}';
    const totalToken = '{total}';
    const currentPosition: number = template.indexOf(currentToken);
    const totalPosition: number = template.indexOf(totalToken);
    let separator: string = 'of';

    if (currentPosition >= 0 && totalPosition > currentPosition) {
      const templateSeparator: string = template.slice(currentPosition + currentToken.length, totalPosition).trim();

      if (templateSeparator.length > 0) {
        separator = templateSeparator;
      }
    }

    const hiddenSeparator: HTMLElement = createElementFromHTML('span', `<span class="${VISUALLY_HIDDEN_CLASS}"></span>`);
    hiddenSeparator.textContent = separator;

    const visibleSeparator: HTMLElement = createElementFromHTML('span', '<span></span>');

    visibleSeparator.setAttribute(ARIA_HIDDEN, TRUE);
    visibleSeparator.textContent = '/';

    count.replaceChildren(
      document.createTextNode(`${current} `),
      hiddenSeparator,
      visibleSeparator,
      document.createTextNode(` ${total}`)
    );
  }

  private setNavigationButtonLabel(button: HTMLElement, template: string, alt: string): void {
    const label: string = this.formatTemplate(template, { alt });

    button.setAttribute(ARIA_LABEL, label);

    const hiddenLabel: HTMLElement | null = button.querySelector<HTMLElement>(`.${VISUALLY_HIDDEN_CLASS}`);

    if (hiddenLabel !== null) {
      hiddenLabel.textContent = label;
    }
  }

  private setupAllEventListeners(): void {
    if (this.closeModalButton === null || this.previousButton === null || this.nextButton === null || this.allThumbnailButtons === null) {
      return;
    }

    this.handleClickOutsideRef = this.handleClickOutside.bind(this);
    document.addEventListener('click', this.handleClickOutsideRef);
    document.addEventListener('keydown', this.handleClickOutsideRef);

    this.closeDialogRef = this.closeDialog.bind(this);
    this.closeModalButton.addEventListener('click', this.closeDialogRef);

    this.handleImageNavigationActionRef = this.handleImageNavigationAction.bind(this);
    this.previousButton.addEventListener('click', this.handleImageNavigationActionRef);
    this.nextButton.addEventListener('click', this.handleImageNavigationActionRef);

    this.handleSwipeLeftRef = this.handleSwipeLeft.bind(this);
    document.addEventListener('swiped-left', this.handleSwipeLeftRef);

    this.handleSwipeRightRef = this.handleSwipeRight.bind(this);
    document.addEventListener('swiped-right', this.handleSwipeRightRef);

    this.allThumbnailButtons.forEach(this.registerThumbnailHandler.bind(this));
  }

  private showImage(target: HTMLElement): void {
    if (this.galleryContainer === null) {
      return;
    }

    const modalDialog: HTMLDialogElement = createElementFromHTML('dialog', '<dialog></dialog>');
    const existingElement: HTMLElement | null = document.getElementById(MODAL_ID);
    const existingModalDialog: HTMLDialogElement | null = existingElement instanceof HTMLDialogElement ? existingElement : null;
    const thumbnailImage: HTMLImageElement | null = target.querySelector('img');

    if (thumbnailImage === null) {
      return;
    }

    const galleryConfig: IAccessibleGalleryConfig = this.getGalleryConfig();
    const navigationLabel: string = this.getLabel(galleryConfig.navigationLabel, DEFAULT_NAVIGATION_LABEL);

    modalDialog.innerHTML = `
      <h2 class="${VISUALLY_HIDDEN_CLASS}" id="${MODAL_HEADING_ID}"></h2>
      <nav id="${MODAL_ACTIONS_ID}" class="accessible-gallery-modal__actions">
        <button type="button" class="accessible-gallery-modal__previous-image" id="${MODAL_PREVIOUS_BUTTON_ID}">
          <span><small class="${VISUALLY_HIDDEN_CLASS}"></small></span>
        </button>
        <button type="button" class="accessible-gallery-modal__next-image" id="${MODAL_NEXT_BUTTON_ID}">
          <span><small class="${VISUALLY_HIDDEN_CLASS}"></small></span>
        </button>
      </nav>
      <div id="${MODAL_INNER_CONTAINER_ID}" class="accessible-gallery-modal__inner-container">
        <div id="${MODAL_IMAGE_CONTAINER_ID}" class="accessible-gallery-modal__inner-container__image"></div>
        <div id="${MODAL_THUMBNAILS_CONTAINER_ID}" class="accessible-gallery-modal__inner-container__thumbnails"></div>
      </div>`;
    modalDialog.id = MODAL_ID;
    modalDialog.className = 'accessible-gallery-modal';
    modalDialog.setAttribute('aria-labelledby', MODAL_HEADING_ID);

    const highestZIndex: number = CommonUtilities.getHighestZindex();

    modalDialog.style.zIndex = globalThis.String(highestZIndex + 1);

    const modalActionsContainer: HTMLElement | null = modalDialog.querySelector(`#${MODAL_ACTIONS_ID}`);

    if (modalActionsContainer === null) {
      return;
    }

    modalActionsContainer.setAttribute(ARIA_LABEL, navigationLabel);
    modalActionsContainer.style.zIndex = globalThis.String(highestZIndex + 1);

    const setButtonZIndex = (button: HTMLButtonElement): void => {
      button.style.zIndex = globalThis.String(highestZIndex + 2);
    };

    globalThis.Array.from<HTMLButtonElement>(modalActionsContainer.querySelectorAll('button')).forEach(setButtonZIndex);

    const modalInnerContainer: HTMLElement | null = modalDialog.querySelector(`#${MODAL_INNER_CONTAINER_ID}`);
    const modalInnerContainerWithImage: HTMLElement | null = modalDialog.querySelector(`#${MODAL_IMAGE_CONTAINER_ID}`);
    const modalInnerContainerWithThumbnails: HTMLElement | null = modalDialog.querySelector(`#${MODAL_THUMBNAILS_CONTAINER_ID}`);

    if (modalInnerContainer === null || modalInnerContainerWithImage === null || modalInnerContainerWithThumbnails === null) {
      return;
    }

    this.modalInnerContainer = modalInnerContainer;
    this.modalInnerContainerWithImage = modalInnerContainerWithImage;
    this.modalInnerContainerWithThumbnails = modalInnerContainerWithThumbnails;

    this.createFigureWithImage(thumbnailImage, target.dataset.src, this.modalInnerContainerWithImage, 'accessible_gallery_image');
    this.createThumbnailsList(target);

    this.previousButton = modalDialog.querySelector<HTMLElement>(`#${MODAL_PREVIOUS_BUTTON_ID}`);
    this.nextButton = modalDialog.querySelector<HTMLElement>(`#${MODAL_NEXT_BUTTON_ID}`);

    if (this.previousButton === null || this.nextButton === null) {
      return;
    }

    this.updateModalNavigationLabels();

    if (existingModalDialog !== null) {
      existingModalDialog.remove();
    }

    this.closeModalButton = createElementFromHTML('button', `<button type="button" id="${MODAL_CLOSE_BUTTON_ID}" class="accessible-gallery-modal__close-button"><span><small class="${VISUALLY_HIDDEN_CLASS}"></small></span></button>`);
    this.closeModalButton.type = 'button';
    const closeButtonLabel: HTMLElement | null = this.closeModalButton.querySelector<HTMLElement>('small');

    if (closeButtonLabel !== null) {
      closeButtonLabel.textContent = galleryConfig.closeButtonMessage;
    }

    modalDialog.appendChild(this.closeModalButton);
    document.body.appendChild(modalDialog);
    document.body.classList.add(GALLERY_ACTIVE_CLASS);

    this.setupAllEventListeners();

    const modalDialogTitleHeading: HTMLHeadingElement | null = modalDialog.querySelector<HTMLHeadingElement>('h2');

    if (modalDialogTitleHeading !== null) {
      modalDialogTitleHeading.textContent = galleryConfig.galleryTitle;
    }

    globalThis.setTimeout((): void => {
      modalDialog.showModal();
    }, 500);
  }

  private showOriginalImageFromThumbnail(targetThumbnail: HTMLButtonElement): void {
    if (this.galleryContainer === null) {
      return;
    }

    const targetImageButton: HTMLElement | null = this.galleryContainer.querySelector<HTMLElement>(`[${GALLERY_LINK_ID_ATTRIBUTE}="${targetThumbnail.dataset.accessibleGalleryLinkId}"]`);
    const targetImageLiItem: HTMLLIElement | null = targetImageButton?.closest<HTMLLIElement>(`[${GALLERY_ITEM_ATTRIBUTE}]`) ?? null;

    if (targetImageLiItem === null) {
      return;
    }

    this.findGalleryItemIndex(targetImageLiItem);
    this.navigateToImage(this.currentGalleryItemIndex);
  }

  private updateInlineNavigationLabels(container: HTMLElement, index: number): void {
    const root: HTMLElement | undefined = this.inlineRoots.get(container);

    if (root === undefined) {
      return;
    }

    const previousButton: HTMLButtonElement | null = root.querySelector<HTMLButtonElement>('.accessible-gallery-inline__previous-image');
    const nextButton: HTMLButtonElement | null = root.querySelector<HTMLButtonElement>('.accessible-gallery-inline__next-image');
    const items: HTMLElement[] = this.getInlineItems(container);

    if (previousButton === null || nextButton === null || this.hasItems(items) === false) {
      return;
    }

    const config: IAccessibleGalleryConfig = this.getGalleryConfig();
    const previousIndex: number = (index - 1 + items.length) % items.length;
    const nextIndex: number = (index + 1) % items.length;

    this.setNavigationButtonLabel(previousButton, this.getLabel(config.previousImageLabel, DEFAULT_PREVIOUS_IMAGE_LABEL), this.getGalleryItemAlt(items, previousIndex));
    this.setNavigationButtonLabel(nextButton, this.getLabel(config.nextImageLabel, DEFAULT_NEXT_IMAGE_LABEL), this.getGalleryItemAlt(items, nextIndex));
  }

  private updateInlineView(container: HTMLElement, requestedIndex: number): void {
    const items: HTMLElement[] = this.getInlineItems(container);

    if (this.hasItems(items) === false) {
      return;
    }

    const index: number = ((requestedIndex % items.length) + items.length) % items.length;

    this.galleryContainer = container;
    this.allGalleryItems = items;
    this.currentGalleryItemIndex = index;
    this.inlineCurrentIndex.set(container, index);
    this.updateInlineNavigationLabels(container, index);

    const config: IAccessibleGalleryConfig = this.getGalleryConfig();
    const root: HTMLElement | undefined = this.inlineRoots.get(container);

    if (root === undefined) {
      return;
    }

    const imageContainer: HTMLElement | null = root.querySelector<HTMLElement>('.accessible-gallery-inline__image');
    const count: HTMLElement | null = root.querySelector<HTMLElement>('.accessible-gallery-inline__count');

    if (imageContainer === null || count === null) {
      return;
    }

    const galleryButton: HTMLElement | null = items[index]?.querySelector<HTMLElement>(`[${GALLERY_LINK_ATTRIBUTE}]`) ?? null;
    const image: HTMLImageElement | null = galleryButton?.querySelector<HTMLImageElement>('img') ?? null;

    if (galleryButton === null || image === null) {
      return;
    }

    this.createFigureWithImage(image, galleryButton.dataset.src, imageContainer, 'accessible_gallery_inline_image', config.inlineGalleryCaption ?? false);
    this.fitInlineCaptionToImage(imageContainer);

    this.setInlineCount(count, index + 1, items.length, this.getLabel(config.imageCountLabel, DEFAULT_IMAGE_COUNT_LABEL));

    const buttons: NodeListOf<HTMLButtonElement> = root.querySelectorAll<HTMLButtonElement>(`.${INLINE_THUMBNAIL_CLASS}`);

    buttons.forEach(this.updateThumbnailSelection.bind(this, index));

    const activeButton: HTMLButtonElement | undefined = buttons[index];

    if (activeButton !== undefined) {
      activeButton.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest'
      });
    }
  }

  private updateModalNavigationLabels(): void {
    const total: number = this.allGalleryItems.length;

    if (this.previousButton === null || this.nextButton === null || total === 0) {
      return;
    }

    const config: IAccessibleGalleryConfig = this.getGalleryConfig();
    const currentIndex: number = this.currentGalleryItemIndex;
    const previousIndex: number = (currentIndex - 1 + total) % total;
    const nextIndex: number = (currentIndex + 1) % total;

    this.setNavigationButtonLabel(this.previousButton, this.getLabel(config.previousImageLabel, DEFAULT_PREVIOUS_IMAGE_LABEL), this.getGalleryItemAlt(this.allGalleryItems, previousIndex));
    this.setNavigationButtonLabel(this.nextButton, this.getLabel(config.nextImageLabel, DEFAULT_NEXT_IMAGE_LABEL), this.getGalleryItemAlt(this.allGalleryItems, nextIndex));
  }

  private updateThumbnailSelection(index: number, button: HTMLButtonElement, buttonIndex: number): void {
    const selected: boolean = buttonIndex === index;

    if (selected) {
      button.setAttribute(ARIA_CURRENT, TRUE);
    } else {
      button.removeAttribute(ARIA_CURRENT);
    }

    button.classList.toggle(SELECTED_CLASS, selected);
  }

  public init(): void {
    if (document.readyState !== 'loading') {
      this.applyActions();

      return;
    }

    document.addEventListener('DOMContentLoaded', this.applyActions.bind(this), { once: true });
  }

}
