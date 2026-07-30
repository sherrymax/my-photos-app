/**
 * XMP Parser Utility
 * Parses .xmp sidecar files and extracts metadata
 * Compatible with Apple Photos and other photo management apps
 */

/**
 * Parse XMP file content
 * Extracts common metadata fields from XMP/XML format
 */
export const parseXMP = (xmpContent) => {
  if (!xmpContent) return {};

  const metadata = {
    title: null,
    description: null,
    keywords: [],
    rating: 0,
    location: null,
    latitude: null,
    longitude: null,
    cameraMake: null,
    cameraModel: null,
    iso: null,
    aperture: null,
    shutterSpeed: null,
    focalLength: null,
    dateCreated: null,
    dateModified: null,
    creator: null,
    copyright: null,
    faces: [],
    edits: {
      exposure: null,
      contrast: null,
      saturation: null,
      brightness: null,
      highlights: null,
      shadows: null,
    },
  };

  try {
    // Extract title
    const titleMatch = xmpContent.match(
      /<dc:title>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/
    );
    if (titleMatch) metadata.title = titleMatch[1];

    // Extract description
    const descMatch = xmpContent.match(
      /<dc:description>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/
    );
    if (descMatch) metadata.description = descMatch[1];

    // Extract keywords
    const keywordsMatch = xmpContent.matchAll(
      /<rdf:li[^>]*>([^<]+)<\/rdf:li>/g
    );
    for (const match of keywordsMatch) {
      if (match[1] && !match[1].includes('http')) {
        metadata.keywords.push(match[1]);
      }
    }

    // Extract rating (xmp:Rating)
    const ratingMatch = xmpContent.match(/<xmp:Rating>(\d+)<\/xmp:Rating>/);
    if (ratingMatch) metadata.rating = parseInt(ratingMatch[1]);

    // Extract GPS location
    const gpsLatMatch = xmpContent.match(/<exif:GPSLatitude>([^<]+)<\/exif:GPSLatitude>/);
    const gpsLonMatch = xmpContent.match(/<exif:GPSLongitude>([^<]+)<\/exif:GPSLongitude>/);
    if (gpsLatMatch) metadata.latitude = parseFloat(gpsLatMatch[1]);
    if (gpsLonMatch) metadata.longitude = parseFloat(gpsLonMatch[1]);

    // Extract camera information
    const cameraMatch = xmpContent.match(/<exif:Make>([^<]+)<\/exif:Make>/);
    if (cameraMatch) metadata.cameraMake = cameraMatch[1];

    const modelMatch = xmpContent.match(/<exif:Model>([^<]+)<\/exif:Model>/);
    if (modelMatch) metadata.cameraModel = modelMatch[1];

    // Extract EXIF data
    const isoMatch = xmpContent.match(/<exif:ISOSpeedRatings>[\s\S]*?<rdf:li>(\d+)<\/rdf:li>/);
    if (isoMatch) metadata.iso = parseInt(isoMatch[1]);

    const apertureMatch = xmpContent.match(/<exif:FNumber>([^<]+)<\/exif:FNumber>/);
    if (apertureMatch) metadata.aperture = apertureMatch[1];

    const shutterMatch = xmpContent.match(/<exif:ExposureTime>([^<]+)<\/exif:ExposureTime>/);
    if (shutterMatch) metadata.shutterSpeed = shutterMatch[1];

    const focalMatch = xmpContent.match(/<exif:FocalLength>([^<]+)<\/exif:FocalLength>/);
    if (focalMatch) metadata.focalLength = focalMatch[1];

    // Extract dates
    const dateCreatedMatch = xmpContent.match(
      /<xmp:CreateDate>([^<]+)<\/xmp:CreateDate>/
    );
    if (dateCreatedMatch) metadata.dateCreated = dateCreatedMatch[1];

    const dateModifiedMatch = xmpContent.match(
      /<xmp:MetadataDate>([^<]+)<\/xmp:MetadataDate>/
    );
    if (dateModifiedMatch) metadata.dateModified = dateModifiedMatch[1];

    // Extract creator
    const creatorMatch = xmpContent.match(
      /<dc:creator>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/
    );
    if (creatorMatch) metadata.creator = creatorMatch[1];

    // Extract copyright
    const copyrightMatch = xmpContent.match(
      /<dc:rights>[\s\S]*?<rdf:li[^>]*xml:lang="[^"]*">([^<]+)<\/rdf:li>/
    );
    if (copyrightMatch) metadata.copyright = copyrightMatch[1];

    // Extract faces (personInImage for Apple Photos)
    const facesMatches = xmpContent.matchAll(
      /<mwg-rs:Name>([^<]+)<\/mwg-rs:Name>/g
    );
    for (const match of facesMatches) {
      if (match[1]) metadata.faces.push(match[1]);
    }

    // Extract editing adjustments (Apple Photos)
    const exposureMatch = xmpContent.match(/<exif:ExposureBias>([^<]+)<\/exif:ExposureBias>/);
    if (exposureMatch) metadata.edits.exposure = parseFloat(exposureMatch[1]);

    const contrastMatch = xmpContent.match(/<photoshop:Saturation>(\d+)<\/photoshop:Saturation>/);
    if (contrastMatch) metadata.edits.contrast = parseInt(contrastMatch[1]);

  } catch (error) {
    console.error('Error parsing XMP:', error);
  }

  // Clean up null values
  return Object.fromEntries(
    Object.entries(metadata).filter(([_, v]) => v !== null && v !== undefined)
  );
};

/**
 * Extract metadata from file path
 * Infers info from filename and folder structure
 */
export const extractMetadataFromPath = (filePath) => {
  const metadata = {};

  // Extract date from folder structure (YYYY/MM/DD)
  const dateMatch = filePath.match(/\/(\d{4})\/(\d{2})\/(\d{2})\//);
  if (dateMatch) {
    const [, year, month, day] = dateMatch;
    metadata.dateCreated = new Date(
      parseInt(year),
      parseInt(month) - 1,
      parseInt(day)
    ).toISOString();
  }

  // Extract filename info
  const filename = filePath.split('/').pop();
  const nameWithoutExt = filename.split('.')[0];

  // Try to detect date from filename (common formats)
  const dateFormats = [
    /(\d{4})-(\d{2})-(\d{2})/,
    /(\d{4})(\d{2})(\d{2})/,
    /(\d{2})-(\d{2})-(\d{4})/,
  ];

  for (const format of dateFormats) {
    const match = nameWithoutExt.match(format);
    if (match) {
      // Parse based on pattern
      if (match[0].includes('-')) {
        // YYYY-MM-DD format
        metadata.dateCreated = new Date(
          parseInt(match[1]),
          parseInt(match[2]) - 1,
          parseInt(match[3])
        ).toISOString();
      } else if (match[1]?.length === 4) {
        // YYYYMMDD format
        metadata.dateCreated = new Date(
          parseInt(match[1]),
          parseInt(match[2]) - 1,
          parseInt(match[3])
        ).toISOString();
      } else {
        // DD-MM-YYYY format
        metadata.dateCreated = new Date(
          parseInt(match[3]),
          parseInt(match[2]) - 1,
          parseInt(match[1])
        ).toISOString();
      }
      break;
    }
  }

  return metadata;
};

/**
 * Merge XMP metadata with path-extracted metadata
 */
export const mergeMetadata = (xmpMetadata, pathMetadata) => {
  return {
    ...pathMetadata,
    ...xmpMetadata,
    dateCreated: xmpMetadata.dateCreated || pathMetadata.dateCreated,
  };
};

/**
 * Format metadata for display
 */
export const formatMetadataForDisplay = (metadata) => {
  const formatted = {};

  if (metadata.title) formatted.Title = metadata.title;
  if (metadata.description) formatted.Description = metadata.description;
  if (metadata.keywords?.length) formatted.Keywords = metadata.keywords.join(', ');
  if (metadata.rating) formatted.Rating = '⭐'.repeat(metadata.rating);
  if (metadata.cameraMake) formatted['Camera Make'] = metadata.cameraMake;
  if (metadata.cameraModel) formatted['Camera Model'] = metadata.cameraModel;
  if (metadata.iso) formatted.ISO = metadata.iso;
  if (metadata.aperture) formatted['Aperture'] = `f/${metadata.aperture}`;
  if (metadata.shutterSpeed) formatted['Shutter Speed'] = metadata.shutterSpeed;
  if (metadata.focalLength) formatted['Focal Length'] = metadata.focalLength;
  if (metadata.dateCreated) {
    formatted['Date Created'] = new Date(metadata.dateCreated).toLocaleString();
  }
  if (metadata.creator) formatted.Creator = metadata.creator;
  if (metadata.copyright) formatted.Copyright = metadata.copyright;
  if (metadata.faces?.length) formatted.People = metadata.faces.join(', ');
  if (metadata.latitude && metadata.longitude) {
    formatted.Location = `${metadata.latitude.toFixed(4)}, ${metadata.longitude.toFixed(4)}`;
  }

  return formatted;
};

/**
 * Validate XMP content
 */
export const isValidXMP = (content) => {
  return content.includes('<?xml') && content.includes('</rdf:RDF>');
};

/**
 * Create XMP content from metadata object
 */
export const createXMP = (metadata) => {
  const now = new Date().toISOString();

  let xmp = `<?xml version="1.0" encoding="UTF-8"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/" x:xmptk="Adobe XMP Core 5.6-c140 79.160451, 2017/12/02-11:44:51        ">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
    <rdf:Description rdf:about=""
        xmlns:xmp="http://ns.adobe.com/xap/1.0/"
        xmlns:dc="http://purl.org/dc/elements/1.1/">`;

  if (metadata.title) {
    xmp += `\n      <dc:title><rdf:Alt><rdf:li xml:lang="x-default">${metadata.title}</rdf:li></rdf:Alt></dc:title>`;
  }

  if (metadata.description) {
    xmp += `\n      <dc:description><rdf:Alt><rdf:li xml:lang="x-default">${metadata.description}</rdf:li></rdf:Alt></dc:description>`;
  }

  if (metadata.keywords?.length) {
    xmp += `\n      <dc:subject><rdf:Bag>`;
    metadata.keywords.forEach(kw => {
      xmp += `\n        <rdf:li>${kw}</rdf:li>`;
    });
    xmp += `\n      </rdf:Bag></dc:subject>`;
  }

  xmp += `\n      <xmp:MetadataDate>${now}</xmp:MetadataDate>\n    </rdf:Description>\n  </rdf:RDF>\n</x:xmpmeta>`;

  return xmp;
};
