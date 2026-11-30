export interface IAccessibleGalleryConfig {
  closeButtonMessage: string;
  figureHeight?: string;
  figureWidth?: string;
  fitCaptionToImageWidth?: boolean;
  galleryLabel?: string;
  galleryTitle: string;
  galleryType: 'modal' | 'inline';
  imageCountLabel?: string;
  imageHeight?: string;
  imageWidth?: string;
  inline?: boolean;
  loadingMessage: string;
  navigationLabel?: string;
  nextImage: string;
  nextImageLabel?: string;
  previousImage: string;
  previousImageLabel?: string;
  scrollNextThumbnails?: string;
  scrollPreviousThumbnails?: string;
  thumbnailLabel?: string;
}
